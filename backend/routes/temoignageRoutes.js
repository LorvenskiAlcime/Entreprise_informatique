const express = require('express');
const router = express.Router();
const temoignageController = require('../controllers/temoignageController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.get('/', temoignageController.approuves); // public
router.post('/', verifierToken, temoignageController.creer);
router.get('/tous', verifierToken, estAdmin, temoignageController.tous);
router.put('/:id/approuver', verifierToken, estAdmin, temoignageController.approuver);
router.delete('/:id', verifierToken, estAdmin, temoignageController.supprimer);

module.exports = router;
