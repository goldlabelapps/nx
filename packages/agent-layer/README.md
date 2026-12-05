# [@goldlabelapps/agent-layer](https://www.npmjs.com/package/@goldlabelapps/agent-layer)

> Open-source TypeScript library for making web content, domain knowledge, and services actionable by autonomous AI agents.

Traditional search engines index pages for human eyes: users search, read prose, and make manual purchasing decisions. Autonomous AI agents operate differently. When an agent undertakes a task on behalf of a human, it needs structured domain knowledge, clear capability registries, typed action schemas, and verifiable execution endpoints.

`@goldlabelapps/agent-layer` exposes that machine-actionable layer without breaking existing human-facing websites.

---

## Core Architecture

The package is built on four core pillars:

```
+--------------------------------------------------------------------------+
|                        @goldlabelapps/agent-layer                        |
+--------------------+--------------------+--------------------------------+
|  1. Knowledge      |  2. Capabilities   |  3. Adapters & Endpoints       |
|  - KnowledgeGraph  |  - Registry        |  - OpenAI Function Calling     |
|  - Entities        |  - AgentAction     |  - Anthropic MCP Tools         |
|  - Relations       |  - Validation      |  - /.well-known/agent-layer    |
|  - Constraints     |  - Execution       |  - /llms.txt discovery         |
+--------------------+--------------------+--------------------------------+
```

1. **Structured Knowledge Graph**: Models domain entities, attributes, relationships, and operating constraints into explicit data structures.
2. **Capability Registry & Action Executor**: Declares machine-actionable operations with strict parameter validation and typed execution handlers.
3. **Protocol Adapters**: Generates OpenAI tool schemas and Model Context Protocol (MCP) tool manifests from registered capabilities.
4. **Universal HTTP Routing**: Serves discovery manifests (`/.well-known/agent-layer.json`), `/llms.txt`, knowledge graphs, and execution endpoints over Fetch API and Node.js HTTP.

---

## Step-by-Step Implementation: Amazon Cross-Border Purchasing

To demonstrate real-world utility, `@goldlabelapps/agent-layer` ships with a complete, production-grade cross-border purchasing capability.

### The Problem: Cross-Border Friction and Dropped Revenue

Cross-border ecommerce experiences severe conversion drop-off when consumers discover products listed on foreign Amazon storefronts:

1. **Marketplace Isolation**: Regional platforms (`.com`, `.co.uk`, `.de`, `.co.jp`) operate siloed cart sessions and regional authentication boundaries.
2. **Currency Drag**: Static prices displayed in foreign currencies force shoppers to endure unpredictable bank conversion rates or abandon purchases.
3. **Language Barriers**: Product descriptions, specifications, and regional shipping policies appear in the host marketplace language.
4. **Account Vaulting**: Shoppers cannot easily delegate single-use checkouts without exposing stored payment credentials.

### The Solution: Agentic Cross-Border Checkout

By equipping an autonomous agent with `@goldlabelapps/agent-layer`, the agent receives machine-actionable product identifiers, localized catalog metadata, real-time currency conversion, and regional credential routing.

```
+------------------+       +-----------------------------+       +---------------------+
|  Human Consumer  | ----> | Autonomous Purchasing Agent | ----> | Regional Amazon API |
| (London, GBP)    |       | (Equipped with Agent-Layer) |       | (Tokyo, JPY Store)  |
+------------------+       +-----------------------------+       +---------------------+
                                          |
                                          v
                           +-----------------------------+
                           |  @goldlabelapps/agent-layer |
                           |  - ASIN: B09XYZ1234 (JP)    |
                           |  - Currency: JPY -> GBP     |
                           |  - Locale: ja-JP -> en-GB   |
                           |  - Account: Regional Vault  |
                           +-----------------------------+
```

### 1. Registering the Amazon Capability

Import `createAmazonCrossBorderCapability` and register it with the `CapabilityRegistry`:

```typescript
import {
  CapabilityRegistry,
  AgentExecutor,
  createAmazonCrossBorderCapability,
} from '@goldlabelapps/agent-layer';

// Initialise registry and attach Amazon capability
const registry = new CapabilityRegistry();
registry.registerCapability(createAmazonCrossBorderCapability());

// Initialise executor for validating and dispatching agent requests
const executor = new AgentExecutor(registry);
```

### 2. Executing Cross-Border Purchases

When an autonomous agent receives an instruction to purchase an item from Amazon Japan, it invokes the registered action with localized settlement details:

```typescript
const result = await executor.execute('amazon_cross_border_checkout', {
  asin: 'B09XYZ1234',
  sourceMarketplace: 'JP',
  targetCurrency: 'GBP',
  targetLocale: 'en-GB',
  preferredAccountVaultId: 'vault_secure_token_8892',
  quantity: 1,
});

if (result.success) {
  console.log('Order confirmed:', result.data.orderId);
  console.log('Product:', result.data.productTitle);
  console.log('Settlement price:', result.data.pricing.formattedSettlementPrice);
  console.log('Estimated delivery:', result.data.deliveryEstimateDays, 'days');
}
```

### 3. Custom Catalog Resolution Hook

Applications can hook their own product databases, scraping pipelines, or official Amazon Selling Partner APIs into the capability:

```typescript
const customCapability = createAmazonCrossBorderCapability({
  catalogResolver: async (asin, marketplace) => {
    // Custom database or API resolution logic
    const item = await fetchProductFromMarketplace(asin, marketplace);
    if (!item) return null;

    return {
      asin: item.asin,
      title: item.title,
      price: item.price,
      currency: item.currency,
      inStock: item.inventoryCount > 0,
    };
  },
  orderPrefix: 'MYSTORE-XB',
});
```

### 4. Protocol Adapters (OpenAI & Anthropic MCP)

Export the Amazon capability directly into LLM tool calling formats:

```typescript
import { toOpenAITools, toMcpTools } from '@goldlabelapps/agent-layer';

// OpenAI Function Calling format
const openAiTools = toOpenAITools(registry);

// Model Context Protocol (MCP) format
const mcpTools = toMcpTools(registry);
```

### 5. Serving Discovery & Execution Endpoints

Mount the agent layer in Next.js, Cloudflare Workers, or Node.js HTTP servers:

```typescript
import {
  createAgentManifest,
  createAgentFetchHandler,
} from '@goldlabelapps/agent-layer';

const manifest = createAgentManifest({
  name: 'Global Ecommerce Gateway',
  description: 'Autonomous cross-border purchasing interface powered by Agent Layer',
  registry,
});

export const fetchHandler = await createAgentFetchHandler({
  manifest,
  executor,
});
```

---

## Action Parameter Schema

The `amazon_cross_border_checkout` action enforces strict schema validation before executing:

| Parameter | Type | Required | Default | Description |
| :--- | :--- | :--- | :--- | :--- |
| `asin` | `string` | Yes | - | Amazon Standard Identification Number (10 alphanumeric characters). |
| `sourceMarketplace` | `string` | Yes | - | Regional Amazon marketplace code (`US`, `UK`, `DE`, `JP`, `FR`, `IT`, `ES`, `CA`). |
| `targetCurrency` | `string` | No | `GBP` | Target settlement currency (`GBP`, `USD`, `EUR`, `JPY`, `CAD`). |
| `targetLocale` | `string` | No | `en-GB` | BCP-47 locale tag for formatting descriptions and confirmation messages. |
| `preferredAccountVaultId` | `string` | Yes | - | Secure tokenised identifier referencing stored marketplace credentials in account vault. |
| `quantity` | `number` | No | `1` | Number of units to purchase. |

---

## Verification & Testing

The package includes native Node.js test coverage verifying knowledge graph operations, schema validation, protocol adapter conversions, and Amazon cross-border transactions:

```bash
pnpm test
```

### Test Suite Output

```text
✔ Protocol Adapters: toOpenAITools and toMcpTools
✔ HTTP Router & Fetch Handler: Manifest, Knowledge, Execution endpoints
✔ Node HTTP Handler: native node http integration
✔ KnowledgeGraph entity and relation management
✔ CapabilityRegistry action management and filtering
✔ createAgentManifest generates valid manifest metadata
✔ AgentExecutor validates inputs and executes handlers successfully
✔ Amazon Cross-Border Capability: registration and parameter schema
✔ Amazon Cross-Border Capability: currency conversion and formatting utilities
✔ Amazon Cross-Border Capability: input validation error states
✔ Amazon Cross-Border Capability: successful cross-border checkout execution
✔ Amazon Cross-Border Capability: custom catalog resolver injection
✔ Amazon Cross-Border Capability: OpenAI and MCP tool adapter translation
✔ resolveResourceUrl correctly handles relative and absolute URLs
✔ generateLlmsTxt creates minimal valid document
✔ generateLlmsTxt includes site description, details, sections, and resources
✔ generateLlmsTxt handles empty sections and missing optional fields gracefully
✔ generateLlmsTxt throws TypeError on invalid input
✔ generateLlmsTxt output is deterministic
✔ AgentHttpRouter and createAgentFetchHandler serve /llms.txt
ℹ tests 20
ℹ pass 20
ℹ fail 0
```

---

## Documentation Index

Detailed guides and manuals are located in the [`docs/`](./docs/) directory:

- [**Getting Started**](./docs/getting-started.md): Installation, quick start, and your first agent layer in 5 minutes.
- [**Architecture & Mental Model**](./docs/architecture.md): The 4-pillar architectural foundation.
- [**Knowledge Graph**](./docs/knowledge-graph.md): Entities, relations, constraints, and serialization.
- [**Capabilities & Actions**](./docs/capabilities-and-actions.md): Action schemas, parameter validation, and execution handling.
- [**Protocol Adapters**](./docs/protocol-adapters.md): Exporting to OpenAI function calling and Model Context Protocol (MCP) tools.
- [**HTTP & Endpoints**](./docs/http-and-endpoints.md): Manifest endpoints (`/.well-known/agent-layer.json`), `/llms.txt`, Next.js, and Node.js.
- [**Agentic AI Engineering**](./docs/agentic-usage.md): How Antigravity, Claude Code, and Cursor discover and use this package.

---

## License

MIT License. Copyright (c) Goldlabel.
