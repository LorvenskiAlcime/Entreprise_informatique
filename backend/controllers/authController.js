const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const Utilisateur = require('../models/Utilisateur');
const Client = require('../models/Client');
const { emailBienvenue } = require('../utils/mailer');

function genererToken(utilisateur) {
  return jwt.sign(
    { id_utilisateur: utilisateur.id_utilisateur, role: utilisateur.role, email: utilisateur.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/inscription
exports.inscription = async (req, res) => {
  try {
    const { nom, prenom, email, mot_de_passe, telephone, adresse, entreprise, ville, pays } = req.body;

    if (!nom || !prenom || !email || !mot_de_passe) {
      return res.status(400).json({ message: 'Nom, prénom, email et mot de passe sont obligatoires.' });
    }

    const existe = await Utilisateur.trouverParEmail(email);
    if (existe) {
      return res.status(409).json({ message: 'Un compte existe déjà avec cet email.' });
    }

    const hash = await bcrypt.hash(mot_de_passe, 10);
    const id_utilisateur = await Utilisateur.creer({
      nom, prenom, email, mot_de_passe: hash, telephone, adresse, role: 'client'
    });

    await Client.creer(id_utilisateur, { entreprise, ville, pays });

    const utilisateur = await Utilisateur.trouverParId(id_utilisateur);
    const token = genererToken(utilisateur);

    emailBienvenue(utilisateur); // envoi asynchrone, ne bloque pas la réponse

    res.status(201).json({ message: 'Compte créé avec succès.', token, utilisateur });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur lors de l\'inscription.' });
  }
};

// POST /api/auth/connexion
exports.connexion = async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    if (!email || !mot_de_passe) {
      return res.status(400).json({ message: 'Email et mot de passe requis.' });
    }

    const utilisateur = await Utilisateur.trouverParEmail(email);
    if (!utilisateur) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    if (utilisateur.statut !== 'actif') {
      return res.status(403).json({ message: 'Ce compte est suspendu ou inactif.' });
    }

    const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!motDePasseValide) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }

    delete utilisateur.mot_de_passe;
    const token = genererToken(utilisateur);
    res.json({ message: 'Connexion réussie.', token, utilisateur });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur lors de la connexion.' });
  }
};

// GET /api/auth/moi
exports.profil = async (req, res) => {
  try {
    const utilisateur = await Utilisateur.trouverParId(req.utilisateur.id_utilisateur);
    if (!utilisateur) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    res.json(utilisateur);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// PUT /api/auth/moi
exports.mettreAJourProfil = async (req, res) => {
  try {
    const { nom, prenom, telephone, adresse } = req.body;
    await Utilisateur.mettreAJourProfil(req.utilisateur.id_utilisateur, { nom, prenom, telephone, adresse });
    res.json({ message: 'Profil mis à jour avec succès.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/auth/mot-de-passe-oublie (bonus - réinitialisation)
exports.motDePasseOublie = async (req, res) => {
  try {
    const { email } = req.body;
    const utilisateur = await Utilisateur.trouverParEmail(email);
    if (!utilisateur) {
      // On ne révèle pas si l'email existe ou non (sécurité)
      return res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé.' });
    }
    const token = crypto.randomBytes(32).toString('hex');
    const expire = new Date(Date.now() + 3600000); // 1h
    await Utilisateur.definirTokenReset(utilisateur.id_utilisateur, token, expire);

    // TODO (bonus) : envoyer l'email via utils/mailer.js avec le lien contenant `token`
    res.json({ message: 'Si cet email existe, un lien de réinitialisation a été envoyé.', token_dev: token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/auth/reinitialiser-mot-de-passe
exports.reinitialiserMotDePasse = async (req, res) => {
  try {
    const { token, nouveau_mot_de_passe } = req.body;
    const utilisateur = await Utilisateur.trouverParTokenReset(token);
    if (!utilisateur) {
      return res.status(400).json({ message: 'Lien invalide ou expiré.' });
    }
    const hash = await bcrypt.hash(nouveau_mot_de_passe, 10);
    await Utilisateur.mettreAJourMotDePasse(utilisateur.id_utilisateur, hash);
    await Utilisateur.definirTokenReset(utilisateur.id_utilisateur, null, null);
    res.json({ message: 'Mot de passe réinitialisé avec succès.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Erreur serveur.' });
  }
};

// POST /api/auth/deconnexion (côté client : suppression du token)
exports.deconnexion = (req, res) => {
  res.json({ message: 'Déconnexion réussie. Supprimez le token côté client.' });
};
