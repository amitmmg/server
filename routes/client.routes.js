const express = require('express');
const router = express.Router();
const controller = require('../controllers/client.controller');

// ✅ Humne controller mein function ka naam badal diya tha
// Isliye yahan bhi 'handleBoulevardWebhook' use karenge
router.post('/register', controller.handleBoulevardWebhook);

router.get('/today', controller.getTodayClients);

module.exports = router;

