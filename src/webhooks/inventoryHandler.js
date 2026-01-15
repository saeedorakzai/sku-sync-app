const inventoryQueue = require('../queue/inventoryQueue');

const handleInventoryUpdate = async (req, res) => {
    try {
        const { inventory_item_id, location_id, available, sku } = req.body;

        // If no SKU, we can't sync siblings
        if (!sku) {
            console.log('Skipping webhook: No SKU provided');
            return res.status(200).send('Skipped: No SKU');
        }

        console.log(`🔔 Webhook Received: SKU ${sku} changed to ${available}`);

        // Add to Queue
        await inventoryQueue.add('sync-inventory', {
            sku: sku,
            quantity: available,
            locationId: location_id,
            triggerVariantId: req.body.variant_id || '', // Might need to fetch if not in payload
            inventoryItemId: inventory_item_id
        });

        res.status(200).send('Webhook Received & Queued');

    } catch (error) {
        console.error('Error processing webhook:', error);
        res.status(500).send('Internal Server Error');
    }
};

module.exports = { handleInventoryUpdate };
