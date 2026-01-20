require('dotenv').config();
const axios = require('axios');
const { generateAuthHeader } = require('../src/utils/boulevardAuth');
const config = require('../src/config/boulevard.config');

async function createWebhook() {
  const payload = {
    query: `
      mutation createWebhook($input: CreateWebhookInput!) {
        createWebhook(input: $input) {
          webhook {
            id
            url
          }
        }
      }
    `,
    variables: {
      input: {
        url: process.env.WEBHOOK_PUBLIC_URL,
        subscriptions: [{ eventType: "CLIENT_CREATED" }]
      }
    }
  };

  const res = await axios.post(config.ENDPOINT, payload, {
    headers: {
      Authorization: generateAuthHeader(),
      'Content-Type': 'application/json'
    }
  });

  console.log('✅ Webhook Created:', res.data.data.createWebhook.webhook);
}

createWebhook();
