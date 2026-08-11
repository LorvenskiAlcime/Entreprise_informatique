const Contact = require('../models/Contact');

// POST /api/contact (public)
exports.envoyerMessage = async (req, res) => {
  try {
    const { nom, prenom, email, telephone, sujet, message } = req.body;
    if (!nom || !prenom || !email || !message) {
      return res.status(400).json({ message: 'Nom, prénom, email et message sont obligatoires.' });
    }
    await Contact.creer({ nom, prenom, email, telephone, sujet, message });
    res.status(201).json({ message: 'Votre message a été envoyé avec succès.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/contact (admin)
exports.lister = async (req, res) => {
  try {
    const messages = await Contact.lister();
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/contact/:id/lu (admin)
exports.marquerLu = async (req, res) => {
  try {
    await Contact.marquerLu(req.params.id);
    res.json({ message: 'Message marqué comme lu.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
