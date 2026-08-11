const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');
const { verifierToken, estAdmin } = require('../middleware/auth');

router.post('/', verifierToken, messageController.envoyer);
router.get('/mes-messages', verifierToken, messageController.mesMessages);
router.get('/', verifierToken, estAdmin, messageController.tous);
router.put('/:id/lu', verifierToken, estAdmin, messageController.marquerLu);

module.exports = router;
