const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'entreprise_informatique',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Test de connexion au démarrage
async function testConnection() {
  try {
    const conn = await pool.getConnection();
    console.log('Connexion à la base de données MySQL réussie.');
    conn.release();
  } catch (err) {
    console.error('Erreur de connexion à la base de données :');
    console.error('  code   :', err.code);
    console.error('  errno  :', err.errno);
    console.error('  message:', err.message);
    console.error('  sqlState:', err.sqlState);
  }
}

module.exports = { pool, testConnection };
