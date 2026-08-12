const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function autoMigrate() {
  const connexion = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true
  });

  try {
    const [tables] = await connexion.query("SHOW TABLES LIKE 'Utilisateur'");
    if (tables.length > 0) {
      console.log('Base de données déjà initialisée, migration ignorée.');
      await connexion.end();
      return;
    }

    console.log('Aucune table trouvée — création automatique du schéma...');
    const cheminSchema = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    let sql = fs.readFileSync(cheminSchema, 'utf8');

    // Retire les lignes CREATE DATABASE / USE (Railway gère déjà sa propre base)
    sql = sql
      .split('\n')
      .filter(ligne => !ligne.trim().toUpperCase().startsWith('CREATE DATABASE') && !ligne.trim().toUpperCase().startsWith('USE '))
      .join('\n');

    await connexion.query(sql);
    console.log('Schéma créé avec succès automatiquement !');
    await connexion.end();
  } catch (err) {
    console.error('Erreur lors de la migration automatique :', err.message);
    await connexion.end();
  }
}

module.exports = autoMigrate;