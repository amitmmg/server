const shopifyService = require('../services/shopify.service');
const { generateMultipassToken } = require('../utils/multipass');
const webhookStore = require('../store/webhookStore');
const { sendLoginEmail } = require('../utils/email');

exports.handleBoulevardWebhook = async (req, res) => {
  try {
    // Boulevard webhook aksar data.node ke andar client details bhejta hai
    const client = req.body?.data?.node;

    if (!client || !client.email) {
      console.log('Invalid Webhook Data: Email not found');
      return res.status(200).send('OK'); // Boulevard ko 200 bhejte hain taaki retry na kare
    }

    const { firstName, lastName, email, mobilePhone } = client;

    // 1. Webhook Store mein client save karein (Today's list ke liye)
    webhookStore.add(client);
    console.log(`Processing Client: ${email}`);

    // 2. Shopify par customer create karein
    try {
      await shopifyService.createCustomer({
        firstName,
        lastName,
        email,
        mobilePhone,
      });
    } catch (err) {
      console.warn('Shopify sync skipped (Customer might exist):', err.message);
    }

    // 3. Shopify Multipass Token generate karein
    const token = generateMultipassToken(
      { 
        first_name: firstName, 
        last_name: lastName, 
        email: email 
      },
      process.env.SHOPIFY_MULTIPASS_SECRET
    );

    const redirectUrl = `${process.env.SHOPIFY_STORE_URL}/account/login/multipass/${token}`;

    // 4. Email bhejein auto-login link ke saath
    await sendLoginEmail({
      to: email,
      firstName: firstName || 'there',
      loginUrl: redirectUrl,
    });

    return res.status(200).send('Webhook Processed Successfully');

  } catch (err) {
    console.error('Webhook Error:', err.message);
    // Error ke case mein bhi 200 bhej sakte hain agar aap nahi chahte ki Boulevard baar-baar fail ho
    return res.status(500).send('Internal Server Error');
  }
};

exports.getTodayClients = (req, res) => {
  res.json({ success: true, clients: webhookStore.getAll() });
};
