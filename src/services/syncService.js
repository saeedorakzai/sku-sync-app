const shopify = require('../utils/shopify');

const FIND_VARIANTS_BY_SKU_QUERY = `
query findVariantsBySKU($sku: String!) {
  productVariants(first: 50, query: $sku) {
    edges {
      node {
        id
        sku
        inventoryItem {
          id
          tracked
        }
        product {
          id
          title
        }
      }
    }
  }
}
`;

const INVENTORY_ADJUST_MUTATION = `
mutation inventoryAdjustQuantity($input: InventoryAdjustQuantityInput!) {
  inventoryAdjustQuantity(input: $input) {
    inventoryLevel {
      id
      available
    }
    userErrors {
      field
      message
    }
  }
}
`;

// Note: For absolute sync, we might want 'inventorySetHandOnCount' instead of adjust,
// but 'adjust' is safer for concurrent sales. 
// However, to "Match" levels, we usually need 'inventorySetQuantities'.
// Let's use 'inventorySetQuantities' for the most robust sync.

const INVENTORY_SET_MUTATION = `
mutation inventorySetQuantities($input: InventorySetQuantitiesInput!) {
  inventorySetQuantities(input: $input) {
    inventoryAdjustmentGroup {
      reason
      changes {
        name
        delta
      }
    }
    userErrors {
      field
      message
    }
  }
}
`;

class SyncService {
    async getSiblings(session, sku) {
        const client = new shopify.clients.Graphql({ session });
        const response = await client.query({
            data: {
                query: FIND_VARIANTS_BY_SKU_QUERY,
                variables: { sku },
            },
        });
        return response.body.data.productVariants.edges.map(edge => edge.node);
    }

    async updateInventory(session, inventoryItemId, locationId, quantity) {
        const client = new shopify.clients.Graphql({ session });

        const response = await client.query({
            data: {
                query: INVENTORY_SET_MUTATION,
                variables: {
                    input: {
                        reason: "correction",
                        name: "available",
                        ignoreCompareQuantity: true,
                        quantities: [
                            {
                                inventoryItemId: inventoryItemId,
                                locationId: locationId,
                                quantity: quantity
                            }
                        ]
                    }
                },
            },
        });

        const errors = response.body.data.inventorySetQuantities.userErrors;
        if (errors && errors.length > 0) {
            throw new Error(JSON.stringify(errors));
        }

        return response.body.data;
    }
}

module.exports = new SyncService();
