const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');

// Crée automatiquement le schéma au démarrage si les tables n'existent pas encore.
// Pratique pour un déploiement (Render + Neon) : aucune étape manuelle de migration.
async function autoMigrate() {
  try {
    const { rows } = await pool.query("SELECT to_regclass('public.utilisateur') AS table_existe");
    if (rows[0].table_existe) {
      console.log('Base de données déjà initialisée, migration ignorée.');
      return;
    }

    console.log('Aucune table trouvée — création automatique du schéma...');
    const cheminSchema = path.join(__dirname, '..', '..', 'database', 'schema.sql');
    const sql = fs.readFileSync(cheminSchema, 'utf8');

    await pool.query(sql);
    console.log('Schéma créé avec succès automatiquement !');
  } catch (err) {
    console.error('Erreur lors de la migration automatique :', err.message);
  }
}

module.exports = autoMigrate;
