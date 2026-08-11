const express = require('express');
const router = express.Router();
const paiementController = require('../controllers/paiementController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.post('/stripe/creer-intention', verifierToken, paiementController.creerIntentionStripe);
router.post('/stripe/confirmer', verifierToken, paiementController.confirmerPaiementStripe);
router.get('/mes-paiements', verifierToken, paiementController.mesPaiements);
router.get('/transactions', verifierToken, estAdmin, paiementController.toutesTransactions);
router.get('/', verifierToken, estAdmin, paiementController.tous);

module.exports = router;
