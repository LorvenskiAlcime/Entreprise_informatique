const Message = require('../models/Message');
const Client = require('../models/Client');

// POST /api/messages (client authentifié - messagerie interne)
exports.envoyer = async (req, res) => {
  try {
    const { sujet, contenu } = req.body;
    if (!sujet || !contenu) {
      return res.status(400).json({ message: 'Sujet et contenu sont obligatoires.' });
    }
    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Seuls les clients peuvent envoyer un message interne.' });

    await Message.creer(client.id_client, { sujet, contenu });
    res.status(201).json({ message: 'Votre message a été envoyé à l\'administration.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/messages/mes-messages (client)
exports.mesMessages = async (req, res) => {
  try {
    const client = await Client.trouverParUtilisateur(req.utilisateur.id_utilisateur);
    if (!client) return res.status(403).json({ message: 'Accès réservé aux clients.' });
    const messages = await Message.parClient(client.id_client);
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// GET /api/messages (admin)
exports.tous = async (req, res) => {
  try {
    const messages = await Message.tous();
    res.json(messages);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/messages/:id/lu (admin)
exports.marquerLu = async (req, res) => {
  try {
    await Message.marquerLu(req.params.id);
    res.json({ message: 'Message marqué comme lu.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};
