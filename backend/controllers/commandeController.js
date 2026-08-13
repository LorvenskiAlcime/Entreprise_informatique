const Commande = require('../models/Commande');
const Client = require('../models/Client');
const Service = require('../models/Service');
const Paiement = require('../models/Paiement');
const { genererFacturePDF } = require('../utils/facture');

// Vérifie que l'utilisateur connecté a le droit d'accéder à une commande :
// soit c'est un administrateur, soit c'est le client propriétaire de la commande.
async function peutAccederCommande(req, commande) {
  if (req.utilisateur.role === 'admin') return true;
  const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
  return client && client.id_client === commande.id_client;
}

// POST /api/commandes (client authentifié) - créer une commande à partir de services sélectionnés
exports.creerCommande = async (req, res) => {
  try {
    const { services } = req.body; // [{ id_service, quantite }]
    if (!Array.isArray(services) || services.length === 0) {
      return res.status(400).json({ message: 'Veuillez sélectionner au moins un service.' });
    }

    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Seuls les clients peuvent commander.' });

    const ids = services.map(s => s.id_service);
    const servicesDb = await Service.trouverParIds(ids);

    let montant_total = 0;
    const lignes = services.map(s => {
      const svc = servicesDb.find(x => x.id_service === s.id_service);
      if (!svc) throw new Error(`Service ${s.id_service} introuvable`);
      const quantite = s.quantite || 1;
      montant_total += parseFloat(svc.prix) * quantite;
      return { id_service: svc.id_service, quantite, prix: svc.prix };
    });

    const id_commande = await Commande.creer(client.id_client, montant_total);
    for (const ligne of lignes) {
      await Commande.ajouterDetail(id_commande, ligne.id_service, ligne.quantite, ligne.prix);
    }

    res.status(201).json({ message: 'Commande créée.', id_commande, montant_total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: err.message || 'Erreur serveur.' });
  }
};

// GET /api/commandes/mes-commandes (client)
exports.mesCommandes = async (req, res) => {
  try {
    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Accès réservé aux clients.' });

    const commandes = await Commande.parClient(client.id_client);
    for (const c of commandes) {
      c.details = await Commande.detailsCommande(c.id_commande);
    }
    res.json(commandes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/commandes/:id (client propriétaire ou admin)
exports.trouverParId = async (req, res) => {
  try {
    const commande = await Commande.trouverParId(req.params.id);
    if (!commande) return res.status(404).json({ message: 'Commande introuvable.' });
    if (!(await peutAccederCommande(req, commande))) {
      return res.status(403).json({ message: 'Accès refusé : cette commande ne vous appartient pas.' });
    }
    commande.details = await Commande.detailsCommande(commande.id_commande);
    res.json(commande);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/commandes/:id/facture (client propriétaire ou admin) - télécharger la facture PDF
exports.telechargerFacture = async (req, res) => {
  try {
    const commande = await Commande.trouverParId(req.params.id);
    if (!commande) return res.status(404).json({ message: 'Commande introuvable.' });
    if (!(await peutAccederCommande(req, commande))) {
      return res.status(403).json({ message: 'Accès refusé : cette facture ne vous appartient pas.' });
    }

    const infosClient = await Commande.infosClientCommande(req.params.id);
    const details = await Commande.detailsCommande(req.params.id);
    const paiement = await Paiement.parCommande(req.params.id);

    genererFacturePDF(res, { commande, details, paiement, client: infosClient });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur lors de la génération de la facture.' });
  }
};

// GET /api/commandes (admin) - toutes les commandes
exports.toutes = async (req, res) => {
  try {
    const commandes = await Commande.toutes();
    res.json(commandes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
