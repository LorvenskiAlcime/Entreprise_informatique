const { pool } = require('../config/db');

const Utilisateur = {
  async creer({ nom, prenom, email, mot_de_passe, telephone, adresse, role }) {
    const [result] = await pool.query(
      `INSERT INTO Utilisateur (nom, prenom, email, mot_de_passe, telephone, adresse, role)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nom, prenom, email, mot_de_passe, telephone || null, adresse || null, role || 'client']
    );
    return result.insertId;
  },

  async trouverParEmail(email) {
    const [rows] = await pool.query('SELECT * FROM Utilisateur WHERE email = ?', [email]);
    return rows[0];
  },

  async trouverParId(id) {
    const [rows] = await pool.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, adresse, role, date_creation, statut
       FROM Utilisateur WHERE id_utilisateur = ?`, [id]
    );
    return rows[0];
  },

  async listerTous() {
    const [rows] = await pool.query(
      `SELECT id_utilisateur, nom, prenom, email, telephone, role, date_creation, statut
       FROM Utilisateur ORDER BY date_creation DESC`
    );
    return rows;
  },

  async mettreAJourProfil(id, { nom, prenom, telephone, adresse }) {
    await pool.query(
      `UPDATE Utilisateur SET nom = ?, prenom = ?, telephone = ?, adresse = ? WHERE id_utilisateur = ?`,
      [nom, prenom, telephone, adresse, id]
    );
  },

  async changerStatut(id, statut) {
    await pool.query('UPDATE Utilisateur SET statut = ? WHERE id_utilisateur = ?', [statut, id]);
  },

  async mettreAJourMotDePasse(id, motDePasseHash) {
    await pool.query('UPDATE Utilisateur SET mot_de_passe = ? WHERE id_utilisateur = ?', [motDePasseHash, id]);
  },

  async definirTokenReset(id, token, expire) {
    await pool.query('UPDATE Utilisateur SET reset_token = ?, reset_expire = ? WHERE id_utilisateur = ?', [token, expire, id]);
  },

  async trouverParTokenReset(token) {
    const [rows] = await pool.query(
      'SELECT * FROM Utilisateur WHERE reset_token = ? AND reset_expire > NOW()', [token]
    );
    return rows[0];
  }
};

module.exports = Utilisateur;
