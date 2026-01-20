// controllers/client.controller.js
const boulevardService = require('../services/boulevard.service');
const shopifyService = require('../services/shopify.service');
const { generateMultipassToken } = require('../utils/multipass');
const webhookStore = require('../store/webhookStore');
const { sendLoginEmail } = require('../utils/email');

exports.registerClient = async (req, res) => {
  const { firstName, lastName, email, mobilePhone } = req.body;

  if (!firstName || !lastName || !email) {
    return res.status(400).json({
      success: false,
      error: 'firstName, lastName, and email are required',
    });
  }

  try {
    const client = await boulevardService.createClient({
      firstName,
      lastName,
      email,
      mobilePhone,
    });

    try {
      await shopifyService.createCustomer({
        firstName,
        lastName,
        email,
        mobilePhone,
      });
    } catch (err) {
      console.error('Shopify error:', err.message);
    }

    webhookStore.add(client);

    const token = generateMultipassToken(
      { first_name: firstName, last_name: lastName, email },
      process.env.SHOPIFY_MULTIPASS_SECRET
    );

    const redirectUrl = `${process.env.SHOPIFY_STORE_URL}/account/login/multipass/${token}`;

    // ✅ EMAIL SENT HERE
    await sendLoginEmail({
      to: email,
      firstName,
      loginUrl: redirectUrl,
    });

    return res.json({
      success: true,
      message: 'Client registered & login email sent',
      client,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      error: err.message,
    });
  }
};

exports.getTodayClients = (req, res) => {
  res.json({ success: true, clients: webhookStore.getAll() });
};
