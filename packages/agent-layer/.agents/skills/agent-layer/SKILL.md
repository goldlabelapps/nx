---
name: agent-layer
description: Build machine-actionable web layers, knowledge graphs, capability registries, MCP and OpenAI tools, and llms.txt discovery endpoints using @goldlabelapps/agent-layer. Use whenever asked to make a website, service, or API actionable and discoverable by AI agents.
---

# Agent Layer Skill

Use this skill to turn web applications and APIs into agent-actionable services using `@goldlabelapps/agent-layer`.

## When to Activate This Skill

Activate this skill when:
- Designing a structured knowledge graph for an application domain.
- Registering agent capabilities and executable actions with typed parameter schemas.
- Converting service actions into Model Context Protocol (MCP) or OpenAI function definitions.
- Formatting or generating standardized `llms.txt` files for AI search discovery.
- Exposing `/.well-known/agent-layer.json`, `/llms.txt`, and `/api/agent/*` endpoints in Next.js, Node.js, or Cloudflare Workers.

## Architectural Blueprint

```
┌──────────────────────────────────────────────────────────┐
│ 1. KNOWLEDGE GRAPH                                       │
│    Entities, Relationships, Constraints, Provenance      │
│                                                          │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 2. CAPABILITY REGISTRY                             │  │
│  │    AgentAction, ActionParameter[], ActionHandler   │  │
│  └────────────────────────────────────────────────────┘  │
│                            │                             │
│                            ▼                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 3. PROTOCOL ADAPTERS                               │  │
│  │    toOpenAITools(), toMcpTools(), toJsonSchema()   │  │
│  └────────────────────────────────────────────────────┘  │
│                            │                             │
│                            ▼                             │
│  ┌────────────────────────────────────────────────────┐  │
│  │ 4. ENDPOINT RUNTIME & DISCOVERY                    │  │
│  │    /.well-known/agent-layer.json                   │  │
│  │    /llms.txt (generateLlmsTxt)                     │  │
│  │    /api/agent/execute (AgentExecutor)              │  │
│  └────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────┘
```

## Step-by-Step Implementation Sequence

### Step 1: Model Domain Entities & Relations
Define domain concepts using `KnowledgeGraph`:
```typescript
const graph = new KnowledgeGraph('Logistics');
graph.addEntity({
  id: 'route:lon-syd',
  type: 'Route',
  name: 'London to Sydney',
  attributes: { transitHours: 24, modes: ['air'] }
});
```

### Step 2: Define Actions & Parameter Schemas
Assemble action definitions with explicit types (`string`, `number`, `boolean`, `array`, `object`) and validation constraints:
```typescript
const registry = new CapabilityRegistry();
registry.registerAction({
  name: 'book_freight',
  description: 'Book cargo space on a scheduled route.',
  parameters: [
    { name: 'routeId', type: 'string', description: 'ID of the target route', required: true },
    { name: 'weightKg', type: 'number', description: 'Weight in kilograms', required: true }
  ],
  handler: async (input) => {
    return { success: true, data: { bookingReference: 'FR-88902' } };
  }
});
```

### Step 3: Configure Protocol Adapters (MCP / OpenAI)
Generate tool manifests for consumer agents:
```typescript
const mcpTools = toMcpTools(registry);
const openAiTools = toOpenAITools(registry);
```

### Step 4: Scaffold Discovery Endpoints & Manifests
Create `AgentManifest` and `llms.txt`:
```typescript
const manifest = createAgentManifest({
  name: 'Freight Engine',
  description: 'Autonomous freight booking interface',
  registry,
  knowledgeGraph: graph
});
```

### Step 5: Route HTTP Requests & Verify
Mount the router or Fetch handler:
```typescript
const handler = createAgentFetchHandler({ manifest, knowledgeGraph });
```

Verify with test execution:
- Verify input validation prevents missing or malformed parameters.
- Verify status code 200 on successful execution and 400 on invalid input.
- Run `pnpm test` and `pnpm lint`.

## Reference Materials

- [API Reference](./references/api-reference.md)
- [Manifest & Endpoints Specification](./references/manifest-and-endpoints.md)
- [Schema & Types Reference](./references/schema-and-types.md)
- [Full Server Setup Example](./examples/FullServerSetup.ts)
- [MCP & OpenAI Adapters Example](./examples/McpOpenAiAdapters.ts)
- [Next.js Route Handler Example](./examples/NextjsRouteHandler.ts)
