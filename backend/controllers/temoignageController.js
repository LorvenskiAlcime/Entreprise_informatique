const Temoignage = require('../models/Temoignage');
const Client = require('../models/Client');

// POST /api/temoignages (client authentifié)
exports.creer = async (req, res) => {
  try {
    const { commentaire, note } = req.body;
    if (!commentaire || !note) {
      return res.status(400).json({ message: 'Commentaire et note sont obligatoires.' });
    }
    if (note < 1 || note > 5) {
      return res.status(400).json({ message: 'La note doit être comprise entre 1 et 5.' });
    }
    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Seuls les clients peuvent laisser un avis.' });

    await Temoignage.creer(client.id_client, { commentaire, note });
    res.status(201).json({ message: 'Merci pour votre avis ! Il sera visible après validation par un administrateur.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/temoignages (public - approuvés seulement, pour la page HOME)
exports.approuves = async (req, res) => {
  try {
    const temoignages = await Temoignage.approuves();
    res.json(temoignages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/temoignages/tous (admin)
exports.tous = async (req, res) => {
  try {
    const temoignages = await Temoignage.tous();
    res.json(temoignages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/temoignages/:id/approuver (admin)
exports.approuver = async (req, res) => {
  try {
    await Temoignage.approuver(req.params.id);
    res.json({ message: 'Avis approuvé et publié.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// DELETE /api/temoignages/:id (admin)
exports.supprimer = async (req, res) => {
  try {
    await Temoignage.supprimer(req.params.id);
    res.json({ message: 'Avis supprimé.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
