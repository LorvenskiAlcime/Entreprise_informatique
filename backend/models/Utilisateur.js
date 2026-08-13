const { pool } = require('../config/db');

const Utilisateur = {
  async creer({ nom, prenom, email, mot_de_passe, telephone, adresse, role }) {
    const result = await pool.query(
      `INSERT INTO Utilisateur (nom, prenom, email, mot_de_passe, telephone, adresse, role)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id_utilisateur`,
      [nom, prenom, email, mot_de_passe, telephone || null, adresse || null, role || 'client']
    );
    return result.rows[0].id_utilisateur;
  },

  async trouverParEmail(email) {
    const result = await pool.query('SELECT * FROM Utilisateur WHERE email = $1', [email]);
    return result.rows[0];
  },

  async trouverParId(id) {
    const result = await pool.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, adresse, role, date_creation, statut
       FROM Utilisateur WHERE id_utilisateur = $1`, [id]
    );
    return result.rows[0];
  },

  async listerTous() {
    const result = await pool.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, role, date_creation, statut
       FROM Utilisateur ORDER BY date_creation DESC`
    );
    return result.rows;
  },

  async mettreAJourProfil(id, { nom, prenom, telephone, adresse }) {
    await pool.query(
      `UPDATE Utilisateur SET nom = $1, prenom = $2, telephone = $3, adresse = $4 WHERE id_utilisateur = $5`,
      [nom, prenom, telephone, adresse, id]
    );
  },

  async changerStatut(id, statut) {
    await pool.query('UPDATE Utilisateur SET statut = $1 WHERE id_utilisateur = $2', [statut, id]);
  },

  async mettreAJourMotDePasse(id, motDePasseHash) {
    await pool.query('UPDATE Utilisateur SET mot_de_passe = $1 WHERE id_utilisateur = $2', [motDePasseHash, id]);
  },

  async definirTokenReset(id, token, expire) {
    await pool.query('UPDATE Utilisateur SET reset_token = $1, reset_expire = $2 WHERE id_utilisateur = $3', [token, expire, id]);
  },

  async trouverParTokenReset(token) {
    const result = await pool.query(
      'SELECT * FROM Utilisateur WHERE reset_token = $1 AND reset_expire > NOW()', [token]
    );
    return result.rows[0];
  }
};

module.exports = Utilisateur;
