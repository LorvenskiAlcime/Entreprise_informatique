require('dotenv').config();
const cleStripeValide = process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('xxxx');
const stripe = cleStripeValide ? require('stripe')(process.env.STRIPE_SECRET_KEY) : null;
const Commande = require('../models/Commande');
const Paiement = require('../models/Paiement');
const TransactionPaiement = require('../models/TransactionPaiement');
const { emailConfirmationPaiement } = require('../utils/mailer');


// ==================== STRIPE ====================

// POST /api/paiements/stripe/creer-intention
// Crée une PaymentIntent Stripe pour une commande donnée
exports.creerIntentionStripe = async (req, res) => {
  try {
    const { id_commande } = req.body;
    const commande = await Commande.trouverParId(id_commande);
    if (!commande) return res.status(404).json({ message: 'Commande introuvable.' });
    if (commande.statut === 'payee') return res.status(400).json({ message: 'Cette commande est déjà payée.' });

    // Mode simulation : pas de vraies clés Stripe configurées (utile pour les tests locaux/démo)
    if (!stripe) {
      let paiementSimu = await Paiement.parCommande(id_commande);
      if (paiementSimu) {
        await Paiement.mettreAJourStatut(paiementSimu.id_paiement, 'reussi', `SIMULATION-${Date.now()}`);
      } else {
        const idPaiement = await Paiement.creer({
          id_commande, montant: commande.montant_total, devise: 'USD', mode_paiement: 'stripe',
          transaction_id: `SIMULATION-${Date.now()}`, statut: 'reussi'
        });
        paiementSimu = { id_paiement: idPaiement };
      }
      await TransactionPaiement.creer({
        id_paiement: paiementSimu.id_paiement, prestataire: 'Stripe (simulation)',
        montant: commande.montant_total, statut: 'reussi'
      });
      await Commande.mettreAJourStatut(id_commande, 'payee');
      const infosSimu = await Commande.infosClientCommande(id_commande);
      if (infosSimu) emailConfirmationPaiement({
        email: infosSimu.email, prenom: infosSimu.prenom, montant: infosSimu.montant_total,
        id_commande, mode_paiement: 'Stripe (simulation)'
      });
      return res.json({ simulation: true, message: 'Paiement simulé avec succès (clés Stripe non configurées).' });
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(commande.montant_total * 100), // en cents
      currency: 'usd',
      metadata: { id_commande: String(id_commande) }
    });

    // Réutilise le paiement existant s'il y en a déjà un pour cette commande
    // (ex: l'utilisateur a cliqué "Payer" plusieurs fois) au lieu d'en créer un doublon.
    let paiementExistant = await Paiement.parCommande(id_commande);
    if (paiementExistant) {
      await Paiement.mettreAJourStatut(paiementExistant.id_paiement, 'en_attente', paymentIntent.id);
    } else {
      const idPaiement = await Paiement.creer({
        id_commande,
        montant: commande.montant_total,
        devise: 'USD',
        mode_paiement: 'stripe',
        transaction_id: paymentIntent.id,
        statut: 'en_attente'
      });
      paiementExistant = { id_paiement: idPaiement };
    }

    await TransactionPaiement.creer({
      id_paiement: paiementExistant.id_paiement,
      stripe_paiement_intent: paymentIntent.id,
      prestataire: 'Stripe',
      montant: commande.montant_total,
      statut: 'en_attente',
      donnees_brutes: { id: paymentIntent.id, status: paymentIntent.status, amount: paymentIntent.amount, currency: paymentIntent.currency }
    });

    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la création du paiement Stripe.' });
  }
};

// POST /api/paiements/stripe/confirmer
// Vérifie directement auprès de Stripe qu'un PaymentIntent a bien réussi, puis met à jour la commande.
// Utile en développement local où Stripe ne peut pas appeler notre webhook (pas d'URL publique).
exports.confirmerPaiementStripe = async (req, res) => {
  try {
    if (!stripe) return res.status(400).json({ message: 'Stripe non configuré.' });

    const { payment_intent_id } = req.body;
    const intent = await stripe.paymentIntents.retrieve(payment_intent_id);

    if (intent.status !== 'succeeded') {
      return res.status(400).json({ message: `Paiement non confirmé par Stripe (statut: ${intent.status}).` });
    }

    const id_commande = intent.metadata.id_commande;
    const paiement = await Paiement.parCommande(id_commande);
    if (paiement) {
      await Paiement.mettreAJourStatut(paiement.id_paiement, 'reussi', intent.id);
      const transactions = await TransactionPaiement.parPaiement(paiement.id_paiement);
      if (transactions[0]) await TransactionPaiement.mettreAJourStatut(transactions[0].id_transaction, 'reussi');
    }
    await Commande.mettreAJourStatut(id_commande, 'payee');

    const infos = await Commande.infosClientCommande(id_commande);
    if (infos) emailConfirmationPaiement({
      email: infos.email, prenom: infos.prenom, montant: infos.montant_total,
      id_commande, mode_paiement: 'Stripe'
    });

    res.json({ message: 'Paiement confirmé.', statut: 'reussi' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la confirmation du paiement.' });
  }
};

// POST /api/paiements/stripe/webhook
// Confirme le paiement via le webhook Stripe (source de vérité)
exports.webhookStripe = async (req, res) => {
  if (!stripe) return res.status(200).json({ message: 'Stripe non configuré - webhook ignoré (mode simulation actif).' });

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    return res.status(400).send(`Webhook signature invalide : ${err.message}`);
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object;
    const id_commande = intent.metadata.id_commande;
    const paiement = await Paiement.parCommande(id_commande);
    if (paiement) {
      await Paiement.mettreAJourStatut(paiement.id_paiement, 'reussi', intent.id);
      const transactions = await TransactionPaiement.parPaiement(paiement.id_paiement);
      if (transactions[0]) await TransactionPaiement.mettreAJourStatut(transactions[0].id_transaction, 'reussi');
    }
    await Commande.mettreAJourStatut(id_commande, 'payee');

    const infos = await Commande.infosClientCommande(id_commande);
    if (infos) emailConfirmationPaiement({
      email: infos.email, prenom: infos.prenom, montant: infos.montant_total,
      id_commande, mode_paiement: 'Stripe'
    });
  } else if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object;
    const id_commande = intent.metadata.id_commande;
    const paiement = await Paiement.parCommande(id_commande);
    if (paiement) {
      await Paiement.mettreAJourStatut(paiement.id_paiement, 'echoue', intent.id);
      const transactions = await TransactionPaiement.parPaiement(paiement.id_paiement);
      const messageErreur = intent.last_payment_error ? intent.last_payment_error.message : 'Paiement refusé par Stripe.';
      if (transactions[0]) await TransactionPaiement.mettreAJourStatut(transactions[0].id_transaction, 'echoue', messageErreur);
    }
  }

  res.json({ received: true });
};


// ==================== HISTORIQUE ====================

// GET /api/paiements/mes-paiements (client)
exports.mesPaiements = async (req, res) => {
  try {
    const Client = require('../models/Client');
    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Accès réservé aux clients.' });
    const paiements = await Paiement.historiqueClient(client.id_client);
    res.json(paiements);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/paiements (admin)
exports.tous = async (req, res) => {
  try {
    const paiements = await Paiement.tous();
    res.json(paiements);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/paiements/transactions (admin) - détail technique des transactions
exports.toutesTransactions = async (req, res) => {
  try {
    const transactions = await TransactionPaiement.toutes();
    res.json(transactions);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
