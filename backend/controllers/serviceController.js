const Service = require('../models/Service');

// GET /api/services (public - pour la page PRICING)
exports.lister = async (req, res) => {
  try {
    const { categorie } = req.query;
    const services = await Service.lister({ categorie });
    res.json(services);
  } catch (err) {
    console.error('Erreur GET /api/services :', err.message);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/services/tous (admin)
exports.listerTous = async (req, res) => {
  try {
    const services = await Service.listerTous();
    res.json(services);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/services (admin)
exports.creer = async (req, res) => {
  try {
    const { nom_service, description, prix, categorie, image } = req.body;
    if (!nom_service || !prix) {
      return res.status(400).json({ message: 'Nom et prix du service requis.' });
    }
    const id = await Service.creer({ nom_service, description, prix, categorie, image });
    res.status(201).json({ message: 'Service créé.', id_service: id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/services/:id (admin)
exports.mettreAJour = async (req, res) => {
  try {
    const { nom_service, description, prix, categorie, image, statut } = req.body;
    await Service.mettreAJour(req.params.id, { nom_service, description, prix, categorie, image, statut });
    res.json({ message: 'Service mis à jour.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// DELETE /api/services/:id (admin - suppression douce)
exports.supprimer = async (req, res) => {
  try {
    await Service.supprimer(req.params.id);
    res.json({ message: 'Service désactivé.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
