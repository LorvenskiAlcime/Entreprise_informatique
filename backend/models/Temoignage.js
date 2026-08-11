const { pool } = require('../config/db');

const Temoignage = {
  async creer(id_client, { commentaire, note }) {
    const [result] = await pool.query(
      'INSERT INTO Temoignage (id_client, commentaire, note) VALUES (?, ?, ?)',
      [id_client, commentaire, note]
    );
    return result.insertId;
  },

  async approuves() {
    const [rows] = await pool.query(
      `SELECT t.*, u.nom, u.prenom
       FROM Temoignage t
       JOIN Client c ON t.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       WHERE t.approuve = TRUE
       ORDER BY t.date DESC LIMIT 6`
    );
    return rows;
  },

  async tous() {
    const [rows] = await pool.query(
      `SELECT t.*, u.nom, u.prenom, u.email
       FROM Temoignage t
       JOIN Client c ON t.id_client = c.id_client
       JOIN Utilisateur u ON c.id_utilisateur = u.id_utilisateur
       ORDER BY t.date DESC`
    );
    return rows;
  },

  async approuver(id_temoignage) {
    await pool.query('UPDATE Temoignage SET approuve = TRUE WHERE id_temoignage = ?', [id_temoignage]);
  },

  async supprimer(id_temoignage) {
    await pool.query('DELETE FROM Temoignage WHERE id_temoignage = ?', [id_temoignage]);
  }
};

module.exports = Temoignage;
