const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.use(verifierToken, estAdmin);
router.get('/clients', adminController.listerClients);
router.get('/utilisateurs', adminController.listerUtilisateurs);
router.put('/utilisateurs/:id/statut', adminController.changerStatutUtilisateur);
router.get('/statistiques', adminController.statistiques);

module.exports = router;
