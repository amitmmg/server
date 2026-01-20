
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const clientRoutes = require('./routes/client.routes');
const webhookRoutes = require('./routes/webhook.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/clients', clientRoutes);
app.use('/webhooks', webhookRoutes);

module.exports = app;
