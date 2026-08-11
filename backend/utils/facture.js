const PDFDocument = require('pdfkit');

// Génère un PDF de facture et le renvoie directement dans la réponse HTTP (res)
function genererFacturePDF(res, { commande, details, paiement, client }) {
  const doc = new PDFDocument({ margin: 50 });

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=facture-${commande.id_commande}.pdf`);
  doc.pipe(res);

  // En-tête
  doc.fontSize(20).fillColor('#2563eb').text('TechSolutions', { align: 'left' });
  doc.fontSize(10).fillColor('#475569').text('Services informatiques professionnels');
  doc.moveDown(2);

  doc.fontSize(16).fillColor('#0f172a').text(`Facture #${commande.id_commande}`, { align: 'right' });
  doc.fontSize(10).fillColor('#475569').text(`Date : ${new Date(commande.date_commande).toLocaleDateString('fr-FR')}`, { align: 'right' });
  doc.moveDown(2);

  // Infos client
  doc.fontSize(12).fillColor('#0f172a').text('Facturé à :');
  doc.fontSize(10).fillColor('#475569').text(`${client.prenom} ${client.nom}`);
  doc.text(client.email);
  doc.moveDown(1.5);

  // Tableau des services
  doc.fontSize(12).fillColor('#0f172a').text('Détail des services', { underline: true });
  doc.moveDown(0.5);

  const startY = doc.y;
  doc.fontSize(10).fillColor('#0f172a');
  doc.text('Service', 50, startY, { width: 250 });
  doc.text('Qté', 300, startY, { width: 50 });
  doc.text('Prix unitaire', 350, startY, { width: 100 });
  doc.text('Total', 460, startY, { width: 80 });
  doc.moveTo(50, startY + 15).lineTo(540, startY + 15).strokeColor('#e2e8f0').stroke();

  let y = startY + 25;
  details.forEach(d => {
    doc.fontSize(10).fillColor('#475569');
    doc.text(d.nom_service, 50, y, { width: 250 });
    doc.text(String(d.quantite), 300, y, { width: 50 });
    doc.text(`${parseFloat(d.prix).toFixed(2)} $`, 350, y, { width: 100 });
    doc.text(`${(d.prix * d.quantite).toFixed(2)} $`, 460, y, { width: 80 });
    y += 20;
  });

  doc.moveTo(50, y + 5).lineTo(540, y + 5).strokeColor('#e2e8f0').stroke();
  y += 20;
  doc.fontSize(12).fillColor('#0f172a').text(`Total payé : ${parseFloat(commande.montant_total).toFixed(2)} $`, 350, y, { width: 190, align: 'right' });

  // Infos paiement
  if (paiement) {
    y += 40;
    doc.fontSize(10).fillColor('#475569');
    doc.text(`Mode de paiement : ${paiement.mode_paiement}`, 50, y);
    doc.text(`Statut : ${paiement.statut}`, 50, y + 15);
    doc.text(`Référence transaction : ${paiement.transaction_id || 'N/A'}`, 50, y + 30);
  }

  doc.moveDown(4);
  doc.fontSize(9).fillColor('#94a3b8').text('Merci de votre confiance — TechSolutions', 50, 750, { align: 'center' });

  doc.end();
}

module.exports = { genererFacturePDF };
