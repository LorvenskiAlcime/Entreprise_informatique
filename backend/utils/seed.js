// Script d'initialisation : crée un compte administrateur par défaut
// Exécution : npm run seed
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
require('dotenv').config();

async function seed() {
  try {
    const email = 'admin@entreprise-info.com';
    const motDePasse = 'Admin@2026';

    const existants = await pool.query('SELECT * FROM Utilisateur WHERE email = $1', [email]);
    if (existants.rows.length > 0) {
      console.log('Le compte administrateur existe déjà :', email);
      process.exit(0);
    }

    const hash = await bcrypt.hash(motDePasse, 10);
    const result = await pool.query(
      `INSERT INTO Utilisateur (nom, prenom, email, mot_de_passe, role, statut)
       VALUES ($1, $2, $3, $4, 'admin', 'actif')
       RETURNING id_utilisateur`,
      ['Admin', 'Système', email, hash]
    );

    await pool.query(
      'INSERT INTO Administrateur (id_utilisateur, fonction) VALUES ($1, $2)',
      [result.rows[0].id_utilisateur, 'Administrateur principal']
    );

    console.log('Compte administrateur créé avec succès.');
    console.log('   Email    :', email);
    console.log('   Mot de passe :', motDePasse);
    console.log('   ⚠️  Changez ce mot de passe après la première connexion.');
    process.exit(0);
  } catch (err) {
    console.error('Erreur lors du seed :', err);
    process.exit(1);
  }
}

seed();
