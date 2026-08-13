const { pool } = require('../config/db');

const Client = {
  async creer(id_utilisateur, { entreprise, ville, pays }) {
    const result = await pool.query(
      `INSERT INTO Client (id_utilisateur, entreprise, ville, pays) VALUES ($1, $2, $3, $4)
       RETURNING id_client`,
      [id_utilisateur, entreprise || null, ville || null, pays || null]
    );
    return result.rows[0].id_client;
  },

  async trouverParUtilisateur(id_utilisateur) {
    const result = await pool.query('SELECT * FROM Client WHERE id_utilisateur = $1', [id_utilisateur]);
    return result.rows[0];
  },

  async trouverParId(id_client) {
    const result = await pool.query(
      `SELECT c.*, u.nom, u.prenom, u.email, u.telephone
       FROM Client c JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       WHERE c.id_client = $1`, [id_client]
    );
    return result.rows[0];
  },

  async listerTous() {
    const result = await pool.query(
      `SELECT c.id_client, c.entreprise, c.ville, c.pays, u.nom, u.prenom, u.email, u.telephone, u.statut
       FROM Client c JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY u.date_creation DESC`
    );
    return result.rows;
  },

  async mettreAJour(id_client, { entreprise, ville, pays }) {
    await pool.query(
      'UPDATE Client SET entreprise = $1, ville = $2, pays = $3 WHERE id_client = $4',
      [entreprise, ville, pays, id_client]
    );
  }
};

module.exports = Client;
