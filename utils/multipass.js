const crypto = require('crypto');

exports.generateMultipassToken = (customer, secret) => {
  // 🔑 STEP 1: Derive keys using SHA-256 (Shopify standard)
  const keyMaterial = crypto
    .createHash('sha256')
    .update(secret)
    .digest();

  const encryptionKey = keyMaterial.slice(0, 16); // AES-128
  const signatureKey  = keyMaterial.slice(16, 32); // HMAC

  // 👤 STEP 2: Payload
  const payload = {
  email: customer.email,
  first_name: customer.first_name,
  last_name: customer.last_name,
  created_at: new Date().toISOString()
};


  // 🔐 STEP 3: Encrypt
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-128-cbc', encryptionKey, iv);

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), 'utf8'),
    cipher.final()
  ]);

  // ✍️ STEP 4: Sign
  const signature = crypto
    .createHmac('sha256', signatureKey)
    .update(Buffer.concat([iv, encrypted]))
    .digest();

  // 🔗 STEP 5: Token
  return Buffer.concat([iv, encrypted, signature])
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
};
