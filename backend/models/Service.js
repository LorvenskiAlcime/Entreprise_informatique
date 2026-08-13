const { pool } = require('../config/db');

const Service = {
  async lister({ categorie, statut = 'actif' } = {}) {
    let sql = 'SELECT * FROM Service WHERE statut = $1';
    const params = [statut];
    if (categorie) {
      params.push(categorie);
      sql += ` AND categorie = $${params.length}`;
    }
    sql += ' ORDER BY id_service ASC';
    const result = await pool.query(sql, params);
    return result.rows;
  },

  async listerTous() {
    const result = await pool.query('SELECT * FROM Service ORDER BY id_service ASC');
    return result.rows;
  },

  async trouverParId(id) {
    const result = await pool.query('SELECT * FROM Service WHERE id_service = $1', [id]);
    return result.rows[0];
  },

  async trouverParIds(ids) {
    if (!ids.length) return [];
    const result = await pool.query(
      'SELECT * FROM Service WHERE id_service = ANY($1::int[])', [ids]
    );
    return result.rows;
  },

  async creer({ nom_service, description, prix, categorie, image }) {
    const result = await pool.query(
      `INSERT INTO Service (nom_service, description, prix, categorie, image) VALUES ($1, $2, $3, $4, $5)
       RETURNING id_service`,
      [nom_service, description, prix, categorie, image || null]
    );
    return result.rows[0].id_service;
  },

  async mettreAJour(id, { nom_service, description, prix, categorie, image, statut }) {
    await pool.query(
      `UPDATE Service SET nom_service = $1, description = $2, prix = $3, categorie = $4, image = $5, statut = $6
       WHERE id_service = $7`,
      [nom_service, description, prix, categorie, image, statut, id]
    );
  },

  async supprimer(id) {
    await pool.query('UPDATE Service SET statut = $1 WHERE id_service = $2', ['inactif', id]);
  }
};

module.exports = Service;
