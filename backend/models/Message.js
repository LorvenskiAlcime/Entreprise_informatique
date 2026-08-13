const { pool } = require('../config/db');

const Message = {
  async creer(id_client, { sujet, contenu }) {
    const result = await pool.query(
      `INSERT INTO Message (id_client, sujet, contenu) VALUES ($1, $2, $3)
       RETURNING id_message`,
      [id_client, sujet, contenu]
    );
    return result.rows[0].id_message;
  },

  async parClient(id_client) {
    const result = await pool.query(
      'SELECT * FROM Message WHERE id_client = $1 ORDER BY date_message DESC', [id_client]
    );
    return result.rows;
  },

  async tous() {
    const result = await pool.query(
      `SELECT m.*, u.nom, u.prenom, u.email
       FROM Message m
       JOIN Client c ON m.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY m.date_message DESC`
    );
    return result.rows;
  },

  async marquerLu(id_message) {
    await pool.query('UPDATE Message SET lu = TRUE WHERE id_message = $1', [id_message]);
  }
};

module.exports = Message;
