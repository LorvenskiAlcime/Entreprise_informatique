const { pool } = require('../config/db');

const Client = {
  async creer(id_utilisateur, { entreprise, ville, pays }) {
    const [result] = await pool.query(
      'INSERT INTO Client (id_utilisateur, entreprise, ville, pays) VALUES (?, ?, ?, ?)',
      [id_utilisateur, entreprise || null, ville || null, pays || null]
    );
    return result.insertId;
  },

  async trouverParUtilisateur(id_utilisateur) {
    const [rows] = await pool.query('SELECT * FROM Client WHERE id_utilisateur = ?', [id_utilisateur]);
    return rows[0];
  },

  async trouverParId(id_client) {
    const [rows] = await pool.query(
      `SELECT c.*, u.nom, u.prenom, u.email, u.telephone
       FROM Client c JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       WHERE c.id_client = ?`, [id_client]
    );
    return rows[0];
  },

  async listerTous() {
    const [rows] = await pool.query(
      `SELECT c.id_client, c.entreprise, c.ville, c.pays, u.nom, u.prenom, u.email, u.telephone, u.statut
       FROM Client c JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY u.date_creation DESC`
    );
    return rows;
  },

  async mettreAJour(id_client, { entreprise, ville, pays }) {
    await pool.query(
      'UPDATE Client SET entreprise = ?, ville = ?, pays = ? WHERE id_client = ?',
      [entreprise, ville, pays, id_client]
    );
  }
};

module.exports = Client;
