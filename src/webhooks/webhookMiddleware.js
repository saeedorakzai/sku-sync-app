const crypto = require('crypto');

/**
 * Middleware to verify Shopify Webhook HMAC.
 * Ensures the request actually came from Shopify.
 */
const verifyShopifyWebhook = (req, res, next) => {
    try {
        const hmacHeader = req.get('X-Shopify-Hmac-Sha256');
        const topic = req.get('X-Shopify-Topic');

        if (!hmacHeader) {
            console.error('Missing HMAC header');
            return res.status(401).send('Unauthorized: Missing HMAC header');
        }

        // We need the raw body buffer to verify the signature
        const rawBody = req.rawBody;
        if (!rawBody) {
            console.error('Missing raw body');
            return res.status(500).send('Internal Server Error: Raw body missing');
        }

        const generatedHash = crypto
            .createHmac('sha256', process.env.SHOPIFY_API_SECRET)
            .update(rawBody)
            .digest('base64');

        if (generatedHash !== hmacHeader) {
            console.error(`HMAC validation failed. Expected: ${generatedHash}, Got: ${hmacHeader}`);
            return res.status(401).send('Unauthorized: HMAC validation failed');
        }

        console.log(`✅ Verified Webhook: ${topic}`);
        next();
    } catch (error) {
        console.error('Error verifying webhook:', error);
        res.status(500).send('Internal Server Error');
    }
};

module.exports = verifyShopifyWebhook;
