require('dotenv').config();
const express = require('express');
const { shopifyApi, LATEST_API_VERSION } = require('@shopify/shopify-api');
require('@shopify/shopify-api/adapters/node');

const app = express();
const PORT = process.env.PORT || 3000;

const verifyShopifyWebhook = require('./webhooks/webhookMiddleware');
const { handleInventoryUpdate } = require('./webhooks/inventoryHandler');

// Middleware to parse JSON bodies (needed for webhooks)
app.use(express.json({
    verify: (req, res, buf) => {
        req.rawBody = buf;
    }
}));

// Basic Health Check Route
app.get('/', (req, res) => {
    res.send('Shopify Inventory Sync Server is Running! 🚀');
});

// Webhook Routes
app.post('/webhooks/inventory-update', verifyShopifyWebhook, handleInventoryUpdate);
app.post('/webhooks/order-created', verifyShopifyWebhook, (req, res) => {
    // Orders also trigger inventory updates, so we might not strictly need this 
    // if we listen to inventory_levels/update. 
    // But for faster response, we can implement it later.
    console.log('Order Webhook Received');
    res.status(200).send('Order Received');
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});
