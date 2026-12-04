import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CapabilityRegistry,
  AgentExecutor,
  toOpenAITools,
  toMcpTools,
  createAmazonCrossBorderCapability,
  convertCurrency,
  formatCurrency,
  SUPPORTED_MARKETPLACES,
  type AmazonCheckoutOutput,
} from '../src/index.ts';

test('Amazon Cross-Border Capability: registration and parameter schema', () => {
  const capability = createAmazonCrossBorderCapability();
  assert.equal(capability.id, 'amazon.checkout.crossBorder');
  assert.equal(capability.actions.length, 1);

  const action = capability.actions[0];
  assert.equal(action.name, 'amazon_cross_border_checkout');
  assert.equal(action.method, 'POST');
  assert.equal(action.endpoint, '/api/agent/amazon-checkout');

  const paramNames = action.parameters.map((p) => p.name);
  assert.ok(paramNames.includes('asin'));
  assert.ok(paramNames.includes('sourceMarketplace'));
  assert.ok(paramNames.includes('targetCurrency'));
  assert.ok(paramNames.includes('targetLocale'));
  assert.ok(paramNames.includes('preferredAccountVaultId'));
  assert.ok(paramNames.includes('quantity'));

  const registry = new CapabilityRegistry();
  registry.registerCapability(capability);
  assert.ok(registry.getAction('amazon_cross_border_checkout'));
});

test('Amazon Cross-Border Capability: currency conversion and formatting utilities', () => {
  // Convert 10,000 JPY to GBP (154.5 JPY/USD, 0.79 GBP/USD => 10,000 / 154.5 * 0.79 = 51.13)
  const result = convertCurrency(10000, 'JPY', 'GBP');
  assert.ok(result.convertedAmount > 50 && result.convertedAmount < 53);
  assert.ok(result.rate > 0);

  // Format currency output
  const formattedGbp = formatCurrency(51.13, 'GBP', 'en-GB');
  assert.ok(formattedGbp.includes('51.13'));
  assert.ok(formattedGbp.includes('£') || formattedGbp.includes('GBP'));
});

test('Amazon Cross-Border Capability: input validation error states', async () => {
  const capability = createAmazonCrossBorderCapability();
  const registry = new CapabilityRegistry();
  registry.registerCapability(capability);
  const executor = new AgentExecutor(registry);

  // 1. Missing required parameter (asin)
  const missingAsin = await executor.execute('amazon_cross_border_checkout', {
    sourceMarketplace: 'JP',
    preferredAccountVaultId: 'vault-123',
  });
  assert.equal(missingAsin.success, false);
  assert.equal(missingAsin.error?.code, 'INVALID_INPUT');

  // 2. Invalid ASIN format (not 10 chars)
  const invalidAsin = await executor.execute('amazon_cross_border_checkout', {
    asin: 'SHORT',
    sourceMarketplace: 'JP',
    preferredAccountVaultId: 'vault-123',
  });
  assert.equal(invalidAsin.success, false);
  assert.equal(invalidAsin.error?.code, 'INVALID_ASIN');

  // 3. Unsupported marketplace
  const invalidMarketplace = await executor.execute('amazon_cross_border_checkout', {
    asin: 'B09XYZ1234',
    sourceMarketplace: 'AUSTRALIA',
    preferredAccountVaultId: 'vault-123',
  });
  assert.equal(invalidMarketplace.success, false);
});

test('Amazon Cross-Border Capability: successful cross-border checkout execution', async () => {
  const capability = createAmazonCrossBorderCapability({
    orderPrefix: 'TEST-ORDER',
  });
  const registry = new CapabilityRegistry();
  registry.registerCapability(capability);
  const executor = new AgentExecutor(registry);

  // Checkout Sony headphones from Amazon Japan in JPY, settling in GBP with en-GB formatting
  const response = await executor.execute('amazon_cross_border_checkout', {
    asin: 'B09XYZ1234',
    sourceMarketplace: 'JP',
    targetCurrency: 'GBP',
    targetLocale: 'en-GB',
    preferredAccountVaultId: 'vault_secure_token_8892',
    quantity: 2,
  });

  assert.equal(response.success, true);
  assert.ok(response.data);

  const data = response.data as AmazonCheckoutOutput;
  assert.ok(data.orderId.startsWith('TEST-ORDER-JP-'));
  assert.equal(data.asin, 'B09XYZ1234');
  assert.equal(data.productTitle, 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones');
  assert.equal(data.quantity, 2);
  assert.equal(data.marketplace, 'JP');
  assert.equal(data.targetLocale, 'en-GB');
  assert.equal(data.accountVaultId, 'vault_secure_token_8892');
  assert.equal(data.status, 'CONFIRMED');

  // Pricing verification (49,800 JPY * 2 = 99,600 JPY)
  assert.equal(data.pricing.originalAmount, 99600);
  assert.equal(data.pricing.originalCurrency, 'JPY');
  assert.equal(data.pricing.settlementCurrency, 'GBP');
  assert.ok(data.pricing.settlementAmount > 500 && data.pricing.settlementAmount < 520);
  assert.ok(data.pricing.formattedSettlementPrice.length > 0);
});

test('Amazon Cross-Border Capability: custom catalog resolver injection', async () => {
  const customCapability = createAmazonCrossBorderCapability({
    catalogResolver: async (asin, _marketplace) => {
      if (asin === 'B0CUSTOM99') {
        return {
          asin: 'B0CUSTOM99',
          title: 'Specialized Tokyo Mechanical Keyboard',
          price: 25000,
          currency: 'JPY',
          inStock: true,
        };
      }
      return null;
    },
  });

  const registry = new CapabilityRegistry();
  registry.registerCapability(customCapability);
  const executor = new AgentExecutor(registry);

  // 1. Existing custom item
  const validRes = await executor.execute('amazon_cross_border_checkout', {
    asin: 'B0CUSTOM99',
    sourceMarketplace: 'JP',
    targetCurrency: 'USD',
    preferredAccountVaultId: 'vault_tokyo_01',
  });
  assert.equal(validRes.success, true);
  const validData = validRes.data as AmazonCheckoutOutput;
  assert.equal(validData.productTitle, 'Specialized Tokyo Mechanical Keyboard');
  assert.equal(validData.pricing.settlementCurrency, 'USD');

  // 2. Out-of-catalog / unavailable item
  const unavailableRes = await executor.execute('amazon_cross_border_checkout', {
    asin: 'B0UNKNOWN1',
    sourceMarketplace: 'JP',
    preferredAccountVaultId: 'vault_tokyo_01',
  });
  assert.equal(unavailableRes.success, false);
  assert.equal(unavailableRes.error?.code, 'PRODUCT_UNAVAILABLE');
});

test('Amazon Cross-Border Capability: OpenAI and MCP tool adapter translation', () => {
  const capability = createAmazonCrossBorderCapability();
  const registry = new CapabilityRegistry();
  registry.registerCapability(capability);

  // OpenAI format
  const openAiTools = toOpenAITools(registry);
  assert.equal(openAiTools.length, 1);
  const tool = openAiTools[0];
  assert.equal(tool.type, 'function');
  assert.equal(tool.function.name, 'amazon_cross_border_checkout');
  assert.ok(tool.function.parameters.properties.asin);
  assert.ok(tool.function.parameters.properties.sourceMarketplace.enum);
  assert.deepEqual(
    tool.function.parameters.properties.sourceMarketplace.enum,
    SUPPORTED_MARKETPLACES
  );

  // MCP format
  const mcpTools = toMcpTools(registry);
  assert.equal(mcpTools.length, 1);
  const mcpTool = mcpTools[0];
  assert.equal(mcpTool.name, 'amazon_cross_border_checkout');
  assert.ok(mcpTool.inputSchema.properties.preferredAccountVaultId);
});
