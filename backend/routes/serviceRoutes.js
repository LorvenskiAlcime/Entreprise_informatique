const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.get('/', serviceController.lister); // public - page PRICING
router.get('/tous', verifierToken, estAdmin, serviceController.listerTous);
router.post('/', verifierToken, estAdmin, serviceController.creer);
router.put('/:id', verifierToken, estAdmin, serviceController.mettreAJour);
router.delete('/:id', verifierToken, estAdmin, serviceController.supprimer);

module.exports = router;
