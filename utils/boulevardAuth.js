const crypto = require('crypto');
const config = require('../config/boulevard.config');

exports.generateAuthHeader = () => {
  const prefix = 'blvd-admin-v1';
  const timestamp = Math.floor(Date.now() / 1000);
  const payload = `${prefix}${config.BUSINESS_ID}${timestamp}`;

  const rawKey = Buffer.from(config.API_SECRET, 'base64');
  const signature = crypto
    .createHmac('sha256', rawKey)
    .update(payload)
    .digest('base64');

  const token = `${signature}${payload}`;

  return `Basic ${Buffer.from(`${config.API_KEY}:${token}`).toString('base64')}`;
};
