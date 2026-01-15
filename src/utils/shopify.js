const { shopifyApi, LATEST_API_VERSION } = require('@shopify/shopify-api');
require('@shopify/shopify-api/adapters/node');

const shopify = shopifyApi({
    apiKey: process.env.SHOPIFY_API_KEY,
    apiSecretKey: process.env.SHOPIFY_API_SECRET,
    scopes: ['read_products', 'write_inventory', 'read_inventory'],
    hostName: 'localhost:3000', // Will be updated with ngrok later
    apiVersion: LATEST_API_VERSION,
    isEmbeddedApp: false,
});

module.exports = shopify;
