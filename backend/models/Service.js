const { pool } = require('../config/db');

const Service = {
  async lister({ categorie, statut = 'actif' } = {}) {
    let sql = 'SELECT * FROM Service WHERE statut = ?';
    const params = [statut];
    if (categorie) {
      sql += ' AND categorie = ?';
      params.push(categorie);
    }
    sql += ' ORDER BY id_service ASC';
    const [rows] = await pool.query(sql, params);
    return rows;
  },

  async listerTous() {
    const [rows] = await pool.query('SELECT * FROM Service ORDER BY id_service ASC');
    return rows;
  },

  async trouverParId(id) {
    const [rows] = await pool.query('SELECT * FROM Service WHERE id_service = ?', [id]);
    return rows[0];
  },

  async trouverParIds(ids) {
    if (!ids.length) return [];
    const [rows] = await pool.query(
      `SELECT * FROM Service WHERE id_service IN (${ids.map(() => '?').join(',')})`, ids
    );
    return rows;
  },

  async creer({ nom_service, description, prix, categorie, image }) {
    const [result] = await pool.query(
      'INSERT INTO Service (nom_service, description, prix, categorie, image) VALUES (?, ?, ?, ?, ?)',
      [nom_service, description, prix, categorie, image || null]
    );
    return result.insertId;
  },

  async mettreAJour(id, { nom_service, description, prix, categorie, image, statut }) {
    await pool.query(
      `UPDATE Service SET nom_service = ?, description = ?, prix = ?, categorie = ?, image = ?, statut = ?
       WHERE id_service = ?`,
      [nom_service, description, prix, categorie, image, statut, id]
    );
  },

  async supprimer(id) {
    await pool.query('UPDATE Service SET statut = ? WHERE id_service = ?', ['inactif', id]);
  }
};

module.exports = Service;
