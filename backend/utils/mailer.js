const nodemailer = require('nodemailer');
require('dotenv').config();

let transporteur = null;

function obtenirTransporteur() {
  if (transporteur) return transporteur;
  if (!process.env.SMTP_USER || process.env.SMTP_USER.includes('votre_email')) {
    return null; // SMTP non configuré (ex: en local sans clé) - on ignore silencieusement
  }
  transporteur = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
  return transporteur;
}

async function envoyerEmail({ to, subject, html }) {
  try {
    const t = obtenirTransporteur();
    if (!t) {
      console.log(`[Email non envoyé - SMTP non configuré] Destinataire: ${to} | Sujet: ${subject}`);
      return;
    }
    const info = await t.sendMail({ from: `"TechSolutions" <${process.env.SMTP_USER}>`, to, subject, html });
    console.log(`[Email envoyé avec succès] Destinataire: ${to} | Sujet: ${subject} | ID: ${info.messageId}`);
  } catch (err) {
    console.error('[ERREUR ENVOI EMAIL]', err.message);
    console.error('Détail complet :', err);
  }
}

function emailBienvenue(utilisateur) {
  return envoyerEmail({
    to: utilisateur.email,
    subject: 'Bienvenue chez TechSolutions',
    html: `<h2>Bienvenue, ${utilisateur.prenom} !</h2>
           <p>Votre compte a été créé avec succès sur TechSolutions.</p>
           <p>Vous pouvez dès maintenant consulter nos services et passer commande.</p>`
  });
}

function emailConfirmationPaiement({ email, prenom, montant, id_commande, mode_paiement }) {
  return envoyerEmail({
    to: email,
    subject: `Confirmation de paiement - Commande #${id_commande}`,
    html: `<h2>Merci, ${prenom} !</h2>
           <p>Votre paiement de <strong>${parseFloat(montant).toFixed(2)} $</strong> via ${mode_paiement}
           pour la commande #${id_commande} a été confirmé avec succès.</p>
           <p>Vous pouvez télécharger votre facture depuis votre espace client.</p>`
  });
}

module.exports = { envoyerEmail, emailBienvenue, emailConfirmationPaiement };
