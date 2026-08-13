const { pool } = require('../config/db');

const Contact = {
  async creer({ nom, prenom, email, telephone, sujet, message }) {
    const result = await pool.query(
      `INSERT INTO Contact (nom, prenom, email, telephone, sujet, message) VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id_contact`,
      [nom, prenom, email, telephone || null, sujet || null, message]
    );
    return result.rows[0].id_contact;
  },

  async lister() {
    const result = await pool.query('SELECT * FROM Contact ORDER BY date_message DESC');
    return result.rows;
  },

  async marquerLu(id_contact) {
    await pool.query('UPDATE Contact SET lu = TRUE WHERE id_contact = $1', [id_contact]);
  }
};

module.exports = Contact;
