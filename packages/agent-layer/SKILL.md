---
name: agent-layer
description: Build machine-actionable web layers, knowledge graphs, capability registries, MCP and OpenAI tools, and llms.txt discovery endpoints using @goldlabelapps/agent-layer. Use whenever asked to make a website, service, or API actionable and discoverable by AI agents.
---

# @goldlabelapps/agent-layer

`@goldlabelapps/agent-layer` provides tools to turn websites and web services into agent-actionable systems. Use this skill to expose structured domain knowledge, register executable capabilities, generate Model Context Protocol (MCP) and OpenAI tool schemas, format `llms.txt` files, and serve standardized agent endpoints. Full manual documentation is available in [docs/](./docs/).

## Mental Model (4 Core Pillars)

1. **Knowledge Graph (`KnowledgeGraph`)**: Exposes domain entities, relationships, and constraints in a structured graph format.
2. **Capability Registry (`CapabilityRegistry`, `AgentAction`)**: Declares machine-executable operations, typed input schemas, and execution handlers.
3. **Protocol Adapters (`toOpenAITools`, `toMcpTools`)**: Transforms internal action registries into standard OpenAI function definitions or Anthropic / MCP tool manifests.
4. **Endpoint Runtime (`AgentHttpRouter`, `createAgentFetchHandler`, `generateLlmsTxt`)**: Exposes `/.well-known/agent-layer.json`, `/llms.txt`, and `/api/agent/*` across Fetch API, Next.js, and Node.js runtimes.

---

## Quick Recipes

### 1. Build a Domain Knowledge Graph

```typescript
import { KnowledgeGraph } from '@goldlabelapps/agent-layer';

export function createPetRelocationGraph(): KnowledgeGraph {
  const graph = new KnowledgeGraph('PetRelocation');

  graph.addEntity({
    id: 'provider:air-pets',
    type: 'Provider',
    name: 'AirPets Worldwide',
    attributes: {
      accreditation: 'IATA',
      origins: ['UK'],
      destinations: ['US', 'AU', 'EU'],
    },
  });

  graph.addEntity({
    id: 'requirement:rabies-titer',
    type: 'Requirement',
    name: 'Rabies Titer Test',
    attributes: {
      bloodDrawWaitDays: 30,
      validityMonths: 12,
    },
  });

  graph.addRelation({
    subjectId: 'provider:air-pets',
    predicate: 'verifies_compliance',
    objectId: 'requirement:rabies-titer',
  });

  return graph;
}
```

### 2. Register Actions and Capabilities

```typescript
import { CapabilityRegistry, type AgentAction } from '@goldlabelapps/agent-layer';

export function createServiceRegistry(): CapabilityRegistry {
  const registry = new CapabilityRegistry();

  const calculateQuoteAction: AgentAction = {
    name: 'calculate_quote',
    description: 'Calculate an estimated transport cost for pets based on weight and destination.',
    parameters: [
      { name: 'origin', type: 'string', description: 'Origin country code', required: true },
      { name: 'destination', type: 'string', description: 'Destination country code', required: true },
      { name: 'petWeightKg', type: 'number', description: 'Weight of pet in kg', required: true },
    ],
    handler: async (input) => {
      const weight = input.petWeightKg as number;
      const basePrice = 500;
      const estimatedTotal = basePrice + weight * 25;
      return {
        success: true,
        data: { currency: 'GBP', estimatedTotal },
      };
    },
  };

  registry.registerAction(calculateQuoteAction);
  return registry;
}
```

### 3. Convert Actions to MCP and OpenAI Tools

```typescript
import { toOpenAITools, toMcpTools } from '@goldlabelapps/agent-layer';
import { createServiceRegistry } from './registry';

const registry = createServiceRegistry();

// OpenAI Function calling format:
const openAiTools = toOpenAITools(registry);

// Model Context Protocol (MCP) format:
const mcpTools = toMcpTools(registry);
```

### 4. Generate `llms.txt`

```typescript
import { generateLlmsTxt } from '@goldlabelapps/agent-layer';

const markdown = generateLlmsTxt({
  site: {
    name: 'Goldlabel Consultancy',
    description: 'Bespoke software architecture and AI integrations',
    url: 'https://goldlabel.pro',
  },
  sections: [
    {
      title: 'Documentation',
      resources: [
        { title: 'Agent Layer Specification', url: '/docs/agent-layer' },
        { title: 'API Endpoints', url: '/docs/api' },
      ],
    },
  ],
});
```

### 5. Mount Standard HTTP Endpoints

```typescript
import {
  createAgentManifest,
  createAgentFetchHandler,
} from '@goldlabelapps/agent-layer';
import { createPetRelocationGraph } from './graph';
import { createServiceRegistry } from './registry';

const knowledgeGraph = createPetRelocationGraph();
const registry = createServiceRegistry();

const manifest = createAgentManifest({
  name: 'Pet Relocation Service',
  description: 'AI-actionable pet relocation platform',
  baseUrl: 'https://api.pets.example.com',
  registry,
  knowledgeGraph,
});

export const fetchHandler = createAgentFetchHandler({
  manifest,
  knowledgeGraph,
  llmsTxt: {
    site: { name: 'Pet Relocation Service', url: 'https://api.pets.example.com' },
  },
});
```

---

## Rules & Invariants

- **Always** provide typed parameter definitions (`ActionParameter`) with explicit descriptions for every action argument.
- **Never** return unstructured raw strings from action handlers; always return structured `ActionResult<T>`.
- **Always** validate incoming action payloads before passing to internal database or API logic.
- **Serve** `/.well-known/agent-layer.json` with `Content-Type: application/json`.
- **Serve** `/llms.txt` with `Content-Type: text/plain; charset=utf-8`.
