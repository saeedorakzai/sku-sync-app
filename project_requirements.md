# Shopify SKU Inventory Sync - Project Requirements

## 1. Core Functionality
- **Webhook Listeners**: Create endpoints to receive Shopify webhooks for `orders/paid`, `orders/fulfilled`, and `inventory_levels/update`.
- **SKU-Based Discovery**: When an inventory change is detected for a variant, query the Shopify Admin API (GraphQL preferred) to find all other product variants in the store that share that specific `SKU`.
- **Inventory Propagation**: Update the inventory levels of all "sibling" variants to match the source variant's new `available` quantity.

## 2. Technical Requirements
- **Language/Framework**: Node.js with Express.
- **Shopify Integration**: Use the `@shopify/shopify-api` library or standard fetch/axios calls to the Admin API.
- **Security**: Implement HMAC verification for all incoming Shopify webhooks using the `X-Shopify-Hmac-Sha256` header.
- **Concurrency & Queuing**: Use `BullMQ` or `P-Queue` to ensure updates for the same SKU are processed sequentially to avoid race conditions.

## 3. Critical Safety & Logic
- **Infinite Loop Prevention**: 
    - Implement a mechanism to ignore webhooks triggered by the app itself. 
    - Suggestion: Use a local Redis/Cache to store `(inventory_item_id, quantity, timestamp)` of outgoing updates. If a webhook matching these values arrives within 30 seconds, discard it.
- **Rate Limit Handling**: Implement a delay or queue processor that respects Shopify's API limits (2 REST requests per second or specific GraphQL cost limits).
- **Location Matching**: Ensure inventory updates only affect the specific `location_id` where the original change occurred.

## 4. Deliverables
1. **Server Setup**: Basic Express server with error handling.
2. **Webhook Middleware**: Validation and processing logic.
3. **Sync Service**: A class/module responsible for querying siblings and pushing updates.
4. **Initial Sync Script**: A standalone CLI script to perform a bulk synchronization of all duplicate SKUs to a chosen "Source of Truth" product.
5. **Audit Job**: A daily cron job (implemented via `node-cron`) that fetches all duplicate SKUs and reconciles their counts to catch any missed webhooks.
