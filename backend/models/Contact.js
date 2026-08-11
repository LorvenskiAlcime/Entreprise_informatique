const { pool } = require('../config/db');

const Contact = {
  async creer({ nom, prenom, email, telephone, sujet, message }) {
    const [result] = await pool.query(
      `INSERT INTO Contact (nom, prenom, email, telephone, sujet, message) VALUES (?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, telephone || null, sujet || null, message]
    );
    return result.insertId;
  },

  async lister() {
    const [rows] = await pool.query('SELECT * FROM Contact ORDER BY date_message DESC');
    return rows;
  },

  async marquerLu(id_contact) {
    await pool.query('UPDATE Contact SET lu = TRUE WHERE id_contact = ?', [id_contact]);
  }
};

module.exports = Contact;
