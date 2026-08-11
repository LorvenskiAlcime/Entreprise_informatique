const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.post('/', contactController.envoyerMessage); // public - formulaire de contact
router.get('/', verifierToken, estAdmin, contactController.lister);
router.put('/:id/lu', verifierToken, estAdmin, contactController.marquerLu);

module.exports = router;
