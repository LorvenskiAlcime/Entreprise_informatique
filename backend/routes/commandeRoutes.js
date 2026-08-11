const express = require('express');
const router = express.Router();
const commandeController = require('../controllers/commandeController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.post('/', verifierToken, commandeController.creerCommande);
router.get('/mes-commandes', verifierToken, commandeController.mesCommandes);
router.get('/', verifierToken, estAdmin, commandeController.toutes);
router.get('/:id/facture', verifierToken, commandeController.telechargerFacture);
router.get('/:id', verifierToken, commandeController.trouverParId);

module.exports = router;
