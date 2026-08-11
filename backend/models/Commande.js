const { pool } = require('../config/db');

const Commande = {
  async creer(id_client, montant_total) {
    const [result] = await pool.query(
      'INSERT INTO Commande (id_client, montant_total, statut) VALUES (?, ?, ?)',
      [id_client, montant_total, 'en_attente']
    );
    return result.insertId;
  },

  async ajouterDetail(id_commande, id_service, quantite, prix) {
    await pool.query(
      'INSERT INTO Detail_Commande (id_commande, id_service, quantite, prix) VALUES (?, ?, ?, ?)',
      [id_commande, id_service, quantite, prix]
    );
  },

  async trouverParId(id_commande) {
    const [rows] = await pool.query('SELECT * FROM Commande WHERE id_commande = ?', [id_commande]);
    return rows[0];
  },

  async detailsCommande(id_commande) {
    const [rows] = await pool.query(
      `SELECT dc.*, s.nom_service, s.categorie
       FROM Detail_Commande dc JOIN Service s ON dc.id_service = s.id_service
       WHERE dc.id_commande = ?`, [id_commande]
    );
    return rows;
  },

  async parClient(id_client) {
    const [rows] = await pool.query(
      'SELECT * FROM Commande WHERE id_client = ? ORDER BY date_commande DESC', [id_client]
    );
    return rows;
  },

  async toutes() {
    const [rows] = await pool.query(
      `SELECT co.*, u.nom, u.prenom, u.email
       FROM Commande co
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY co.date_commande DESC`
    );
    return rows;
  },

  async mettreAJourStatut(id_commande, statut) {
    await pool.query('UPDATE Commande SET statut = ? WHERE id_commande = ?', [statut, id_commande]);
  },

  async infosClientCommande(id_commande) {
    const [rows] = await pool.query(
      `SELECT co.*, u.nom, u.prenom, u.email
       FROM Commande co
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       WHERE co.id_commande = ?`, [id_commande]
    );
    return rows[0];
  }
};

module.exports = Commande;
