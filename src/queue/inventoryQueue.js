const { Queue, Worker } = require('bullmq');
const redis = require('../utils/redis');
const syncService = require('../services/syncService');
const shopify = require('../utils/shopify');

const QUEUE_NAME = 'inventory-sync-queue';

// Initialize Queue
const inventoryQueue = new Queue(QUEUE_NAME, { connection: redis });

// Loop Prevention Helper
const CACHE_TTL = 30; // Seconds to ignore duplicate updates
const getCacheKey = (sku, qty) => `sync:${sku}:${qty}`;

// Initialize Worker
const worker = new Worker(QUEUE_NAME, async (job) => {
    const { sku, quantity, locationId, triggerVariantId } = job.data;
    console.log(`👷 Processing Job: Sync SKU ${sku} to Qty ${quantity}`);

    // 1. Loop Prevention Check
    const cacheKey = getCacheKey(sku, quantity);
    const isDuplicate = await redis.get(cacheKey);
    if (isDuplicate) {
        console.log(`🛑 Loop Prevention: Skipping update for ${sku} (Recently updated by us)`);
        return;
    }

    // 2. Create Session (Offline)
    const session = shopify.session.customAppSession(process.env.SHOP_NAME);

    // 3. Find Siblings
    const siblings = await syncService.getSiblings(session, sku);

    // 4. Update Siblings
    for (const variant of siblings) {
        // Skip the variant that triggered this (it's already correct)
        // Note: GraphQL IDs are like "gid://shopify/ProductVariant/12345"
        if (variant.id.endsWith(triggerVariantId)) continue;

        const inventoryItemId = variant.inventoryItem.id;

        // Mark this update in Redis BEFORE sending to Shopify to prevent loop
        await redis.set(cacheKey, 'true', 'EX', CACHE_TTL);

        console.log(`🚀 Updating Sibling: ${variant.product.title} (${variant.id})`);
        await syncService.updateInventory(session, inventoryItemId, locationId, quantity);
    }

    console.log(`✅ Job Complete for ${sku}`);

}, { connection: redis });

worker.on('completed', job => {
    console.log(`Job ${job.id} completed!`);
});

worker.on('failed', (job, err) => {
    console.error(`Job ${job.id} failed: ${err.message}`);
});

module.exports = inventoryQueue;
