const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/db');
const autoMigrate = require('./utils/autoMigrate');

const app = express();

// IMPORTANT : le webhook Stripe a besoin du corps brut (raw), donc on le déclare AVANT express.json()
const paiementController = require('./controllers/paiementController');
app.post('/api/paiements/stripe/webhook', express.raw({ type: 'application/json' }), paiementController.webhookStripe);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Moteur de templates EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '..', 'frontend', 'views'));

// Routes API
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/services', require('./routes/serviceRoutes'));
app.use('/api/contact', require('./routes/contactRoutes'));
app.use('/api/commandes', require('./routes/commandeRoutes'));
app.use('/api/paiements', require('./routes/paiementRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));
app.use('/api/temoignages', require('./routes/temoignageRoutes'));
app.use('/api/messages', require('./routes/messageRoutes'));

// Fichiers statiques (CSS, JS, images uniquement - les pages sont désormais rendues via EJS)
app.use('/css', express.static(path.join(__dirname, '..', 'frontend', 'css')));
app.use('/js', express.static(path.join(__dirname, '..', 'frontend', 'js')));
app.use('/images', express.static(path.join(__dirname, '..', 'frontend', 'images')));

// Route de test API
app.get('/api', (req, res) => {
  res.json({ message: 'API Entreprise Informatique - opérationnelle' });
});

// ---------- Pages (rendues via EJS) ----------
app.get('/', (req, res) => res.render('index'));
app.get('/about', (req, res) => res.render('about'));
app.get('/pricing', (req, res) => res.render('pricing'));
app.get('/contact', (req, res) => res.render('contact'));
app.get('/signin', (req, res) => res.render('signin'));
app.get('/pay-now', (req, res) => res.render('pay-now', {
  stripePublishableKey: process.env.STRIPE_PUBLISHABLE_KEY || ''
}));
app.get('/client-dashboard', (req, res) => res.render('client-dashboard'));
app.get('/admin-dashboard', (req, res) => res.render('admin-dashboard'));

// 404 - route non trouvée
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ message: 'Route API introuvable.' });
  }
  res.status(404).send('Page introuvable. <a href="/">Retour à l\'accueil</a>');
});

// Gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Une erreur interne est survenue.' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
  await testConnection();
  await autoMigrate();
});