const router = require('express').Router();
const controller = require('../controllers/webhook.controller');

router.post('/new-client', controller.newClientWebhook);

module.exports = router;
