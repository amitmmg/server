
const shopifyService = require('../services/shopify.service');
const { generateMultipassToken } = require('../utils/multipass');
const { sendLoginEmail } = require('../utils/email');
const webhookStore = require('../store/webhookStore');

// Duplicate requests ko handle karne ke liye (Idempotency)
const processedWebhooks = new Set();

exports.newClientWebhook = (req, res) => {
    const webhookId = req.body?.idempotencyKey || req.body?.webhookId;
    const client = req.body?.data?.node;
    const email = client?.email;

    // 1. Boulevard ko turant OK bolo taaki wo dobara request na bheje
    res.status(200).send('OK');

    // 2. Background processing
    (async () => {
        try {
            if (!email) return;

            // Agar ye request pehle hi process ho chuki hai, toh skip karein
            if (processedWebhooks.has(webhookId)) {
                console.log(`Skipping duplicate webhook: ${webhookId}`);
                return;
            }
            processedWebhooks.add(webhookId);

            console.log("PROCESSING CLIENT:", email);

            // 3. Backup Store
            webhookStore.add(client);

            // 4. Shopify Sync (Yahan 401 error aa raha hai, API keys check karein)
            try {
                await shopifyService.createCustomer({
                    firstName: client.firstName,
                    lastName: client.lastName,
                    email: email,
                    mobilePhone: client.mobilePhone,
                });
                console.log(`Shopify synced for: ${email}`);
            } catch (err) {
                console.error('Shopify Error (Check API Keys):', err.message);
            }

            // 5. Multipass & Email
            const token = generateMultipassToken(
                { 
                    first_name: client.firstName, 
                    last_name: client.lastName, 
                    email: email,
                    return_to: `${process.env.SHOPIFY_STORE_URL}/collections/all` 
                },
                process.env.SHOPIFY_MULTIPASS_SECRET
            );

            const multipassUrl = `${process.env.SHOPIFY_STORE_URL}/account/login/multipass/${token}`;

            await sendLoginEmail({
                to: email,
                firstName: client.firstName || 'there',
                loginUrl: multipassUrl,
            });

            console.log(`Automation complete: Email sent to ${email}`);

            // 5 minute baad cache saaf karein
            setTimeout(() => processedWebhooks.delete(webhookId), 300000);

        } catch (error) {
            console.error("Critical Error:", error.message);
        }
    })();
};
