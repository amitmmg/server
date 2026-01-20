const axios = require('axios');
const config = require('../config/shopify.config');

exports.createCustomer = async ({ firstName, lastName, email, mobilePhone }) => {
  await axios.post(
    `${config.STORE_URL}/admin/api/2024-01/customers.json`,
    {
      customer: {
        first_name: firstName,
        last_name: lastName,
        email,
        phone: mobilePhone,
        verified_email: true,
        send_email_invite: true
      }
    },
    {
      headers: {
        'X-Shopify-Access-Token': config.ACCESS_TOKEN,
        'Content-Type': 'application/json'
      }
    }
  );
};
