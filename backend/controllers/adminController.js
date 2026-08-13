const Utilisateur = require('../models/Utilisateur');
const Client = require('../models/Client');

// GET /api/admin/clients
exports.listerClients = async (req, res) => {
  try {
    const clients = await Client.listerTous();
    res.json(clients);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/admin/utilisateurs
exports.listerUtilisateurs = async (req, res) => {
  try {
    const utilisateurs = await Utilisateur.listerTous();
    res.json(utilisateurs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/admin/utilisateurs/:id/statut  { statut: 'actif' | 'inactif' | 'suspendu' }
exports.changerStatutUtilisateur = async (req, res) => {
  try {
    const { statut } = req.body;
    if (!['actif', 'inactif', 'suspendu'].includes(statut)) {
      return res.status(400).json({ message: 'Statut invalide.' });
    }
    await Utilisateur.changerStatut(req.params.id, statut);
    res.json({ message: 'Statut mis à jour.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/admin/statistiques (bonus - pour le tableau de bord Chart.js)
exports.statistiques = async (req, res) => {
  try {
    const { pool } = require('../config/db');
    const { rows: [{ total_clients }] } = await pool.query('SELECT COUNT(*)::int AS total_clients FROM Client');
    const { rows: [{ total_commandes }] } = await pool.query('SELECT COUNT(*)::int AS total_commandes FROM Commande');
    const { rows: [{ total_revenus }] } = await pool.query(
      "SELECT COALESCE(SUM(montant),0)::float AS total_revenus FROM Paiement WHERE statut = 'reussi'"
    );
    const { rows: [{ messages_non_lus }] } = await pool.query('SELECT COUNT(*)::int AS messages_non_lus FROM Contact WHERE lu = FALSE');
    const { rows: revenusParMois } = await pool.query(`
      SELECT TO_CHAR(date_paiement, 'YYYY-MM') AS mois, SUM(montant)::float AS total
      FROM Paiement WHERE statut = 'reussi'
      GROUP BY mois ORDER BY mois ASC LIMIT 12
    `);
    const { rows: servicesPopulaires } = await pool.query(`
      SELECT s.nom_service, COUNT(*)::int AS nb_commandes
      FROM Detail_Commande dc JOIN Service s ON dc.id_service = s.id_service
      GROUP BY s.nom_service ORDER BY nb_commandes DESC LIMIT 5
    `);

    res.json({ total_clients, total_commandes, total_revenus, messages_non_lus, revenusParMois, servicesPopulaires });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
