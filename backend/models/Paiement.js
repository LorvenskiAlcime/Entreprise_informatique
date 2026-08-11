const { pool } = require('../config/db');

const Paiement = {
  async creer({ id_commande, montant, devise, mode_paiement, transaction_id, statut }) {
    const [result] = await pool.query(
      `INSERT INTO Paiement (id_commande, montant, devise, mode_paiement, transaction_id, statut)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_commande, montant, devise || 'USD', mode_paiement, transaction_id || null, statut || 'en_attente']
    );
    return result.insertId;
  },

  async mettreAJourStatut(id_paiement, statut, transaction_id) {
    await pool.query(
      'UPDATE Paiement SET statut = ?, transaction_id = COALESCE(?, transaction_id) WHERE id_paiement = ?',
      [statut, transaction_id || null, id_paiement]
    );
  },

  async parCommande(id_commande) {
    const [rows] = await pool.query('SELECT * FROM Paiement WHERE id_commande = ?', [id_commande]);
    return rows[0];
  },

  async historiqueClient(id_client) {
    const [rows] = await pool.query(
      `SELECT p.*, co.date_commande
       FROM Paiement p JOIN Commande co ON p.id_commande = co.id_commande
       WHERE co.id_client = ? ORDER BY p.date_paiement DESC`, [id_client]
    );
    return rows;
  },

  async tous() {
    const [rows] = await pool.query(
      `SELECT p.*, u.nom, u.prenom, u.email
       FROM Paiement p
       JOIN Commande co ON p.id_commande = co.id_commande
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY p.date_paiement DESC`
    );
    return rows;
  }
};

module.exports = Paiement;
