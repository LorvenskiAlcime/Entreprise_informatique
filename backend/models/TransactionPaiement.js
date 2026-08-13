const { pool } = require('../config/db');

const TransactionPaiement = {
  async creer({ id_paiement, stripe_session, stripe_paiement_intent, prestataire, montant, statut, message_erreur, donnees_brutes }) {
    const result = await pool.query(
      `INSERT INTO Transaction_Paiement
       (id_paiement, stripe_session, stripe_paiement_intent, prestataire, montant, statut, message_erreur, donnees_brutes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id_transaction`,
      [
        id_paiement, stripe_session || null, stripe_paiement_intent || null, prestataire || null,
        montant, statut || 'en_attente', message_erreur || null,
        donnees_brutes ? JSON.stringify(donnees_brutes) : null
      ]
    );
    return result.rows[0].id_transaction;
  },

  async parPaiement(id_paiement) {
    const result = await pool.query(
      'SELECT * FROM Transaction_Paiement WHERE id_paiement = $1 ORDER BY date_transaction DESC', [id_paiement]
    );
    return result.rows;
  },

  async mettreAJourStatut(id_transaction, statut, message_erreur) {
    await pool.query(
      'UPDATE Transaction_Paiement SET statut = $1, message_erreur = COALESCE($2, message_erreur) WHERE id_transaction = $3',
      [statut, message_erreur || null, id_transaction]
    );
  },

  async toutes() {
    const result = await pool.query(
      `SELECT t.*, p.mode_paiement, co.id_commande, u.nom, u.prenom
       FROM Transaction_Paiement t
       JOIN Paiement p ON t.id_paiement = p.id_paiement
       JOIN Commande co ON p.id_commande = co.id_commande
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY t.date_transaction DESC`
    );
    return result.rows;
  }
};

module.exports = TransactionPaiement;
