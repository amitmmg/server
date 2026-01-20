const express = require('express');
const router = express.Router();  // ✅ correct Express Router
const controller = require('../controllers/client.controller');

router.post('/register', controller.registerClient);
router.get('/today', controller.getTodayClients);

module.exports = router;
