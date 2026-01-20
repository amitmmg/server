const webhookStore = require('../store/webhookStore');

exports.newClientWebhook = (req, res) => {
  const client = req.body?.data?.node;

  if (client) {
    webhookStore.add(client);
  }

  res.status(200).send('OK');
};
