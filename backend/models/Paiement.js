const { pool } = require('../config/db');

const Paiement = {
  async creer({ id_commande, montant, devise, mode_paiement, transaction_id, statut }) {
    const result = await pool.query(
      `INSERT INTO Paiement (id_commande, montant, devise, mode_paiement, transaction_id, statut)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_paiement`,
      [id_commande, montant, devise || 'USD', mode_paiement, transaction_id || null, statut || 'en_attente']
    );
    return result.rows[0].id_paiement;
  },

  async mettreAJourStatut(id_paiement, statut, transaction_id) {
    await pool.query(
      'UPDATE Paiement SET statut = $1, transaction_id = COALESCE($2, transaction_id) WHERE id_paiement = $3',
      [statut, transaction_id || null, id_paiement]
    );
  },

  async parCommande(id_commande) {
    const result = await pool.query('SELECT * FROM Paiement WHERE id_commande = $1', [id_commande]);
    return result.rows[0];
  },

  async historiqueClient(id_client) {
    const result = await pool.query(
      `SELECT p.*, co.date_commande
       FROM Paiement p JOIN Commande co ON p.id_commande = co.id_commande
       WHERE co.id_client = $1 ORDER BY p.date_paiement DESC`, [id_client]
    );
    return result.rows;
  },

  async tous() {
    const result = await pool.query(
      `SELECT p.*, u.nom, u.prenom, u.email
       FROM Paiement p
       JOIN Commande co ON p.id_commande = co.id_commande
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY p.date_paiement DESC`
    );
    return result.rows;
  }
};

module.exports = Paiement;
