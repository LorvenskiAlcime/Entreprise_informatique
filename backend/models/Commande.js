const { pool } = require('../config/db');

const Commande = {
  async creer(id_client, montant_total) {
    const result = await pool.query(
      `INSERT INTO Commande (id_client, montant_total, statut) VALUES ($1, $2, $3)
       RETURNING id_commande`,
      [id_client, montant_total, 'en_attente']
    );
    return result.rows[0].id_commande;
  },

  async ajouterDetail(id_commande, id_service, quantite, prix) {
    await pool.query(
      'INSERT INTO Detail_Commande (id_commande, id_service, quantite, prix) VALUES ($1, $2, $3, $4)',
      [id_commande, id_service, quantite, prix]
    );
  },

  async trouverParId(id_commande) {
    const result = await pool.query('SELECT * FROM Commande WHERE id_commande = $1', [id_commande]);
    return result.rows[0];
  },

  async detailsCommande(id_commande) {
    const result = await pool.query(
      `SELECT dc.*, s.nom_service, s.categorie
       FROM Detail_Commande dc JOIN Service s ON dc.id_service = s.id_service
       WHERE dc.id_commande = $1`, [id_commande]
    );
    return result.rows;
  },

  async parClient(id_client) {
    const result = await pool.query(
      'SELECT * FROM Commande WHERE id_client = $1 ORDER BY date_commande DESC', [id_client]
    );
    return result.rows;
  },

  async toutes() {
    const result = await pool.query(
      `SELECT co.*, u.nom, u.prenom, u.email
       FROM Commande co
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY co.date_commande DESC`
    );
    return result.rows;
  },

  async mettreAJourStatut(id_commande, statut) {
    await pool.query('UPDATE Commande SET statut = $1 WHERE id_commande = $2', [statut, id_commande]);
  },

  async infosClientCommande(id_commande) {
    const result = await pool.query(
      `SELECT co.*, u.nom, u.prenom, u.email
       FROM Commande co
       JOIN Client c ON co.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       WHERE co.id_commande = $1`, [id_commande]
    );
    return result.rows[0];
  }
};

module.exports = Commande;
