const { Pool } = require('pg');
require('dotenv').config();

// Connexion PostgreSQL.
// En production (Neon, Render...), on fournit une seule variable DATABASE_URL.
// En local, on peut utiliser les variables séparées (DB_HOST, DB_USER, ...).
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false } // requis par Neon et la plupart des Postgres managés
    })
  : new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'entreprise_informatique'
    });

// Test de connexion au démarrage
async function testConnection() {
  try {
    const client = await pool.connect();
    console.log('Connexion à la base de données PostgreSQL réussie.');
    client.release();
  } catch (err) {
    console.error('Erreur de connexion à la base de données :');
    console.error('  code   :', err.code);
    console.error('  message:', err.message);
  }
}

module.exports = { pool, testConnection };
