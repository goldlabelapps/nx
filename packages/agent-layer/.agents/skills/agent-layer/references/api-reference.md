# Agent Layer API Reference

Detailed technical reference for the core classes, interfaces, and helper functions provided by `@goldlabelapps/agent-layer`.

## Core Classes

### `KnowledgeGraph`
Manages a domain knowledge graph of entities, explicit relations, and domain constraints.

```typescript
import { KnowledgeGraph } from '@goldlabelapps/agent-layer';

const graph = new KnowledgeGraph('DomainName');

// Methods:
graph.addEntity(entity: AgentEntity): this;
graph.getEntity(id: string): AgentEntity | undefined;
graph.getEntitiesByType(type: string): AgentEntity[];
graph.addRelation(relation: EntityRelation): this;
graph.getRelationsForEntity(entityId: string): EntityRelation[];
graph.addConstraint(constraint: KnowledgeConstraint): this;
graph.getConstraintsForType(targetType: string): KnowledgeConstraint[];
graph.toJSON(): { domainName?: string; entities: AgentEntity[]; relations: EntityRelation[]; constraints: KnowledgeConstraint[] };
```

---

### `CapabilityRegistry`
Central store for agent actions and capabilities.

```typescript
import { CapabilityRegistry } from '@goldlabelapps/agent-layer';

const registry = new CapabilityRegistry();

// Methods:
registry.registerCapability(capability: AgentCapability): this;
registry.registerAction(action: AgentAction): this;
registry.getCapability(id: string): AgentCapability | undefined;
registry.getAction(name: string): AgentAction | undefined;
registry.listActions(): AgentAction[];
registry.listCapabilities(): AgentCapability[];
registry.toJSON(): { capabilities: AgentCapability[]; standaloneActions: AgentAction[] };
```

---

### `AgentExecutor`
Validates parameters against defined schemas and invokes action handlers.

```typescript
import { AgentExecutor } from '@goldlabelapps/agent-layer';

const executor = new AgentExecutor(registry);

const result = await executor.execute('action_name', { param1: 'value' });
// Returns: ActionResult<T> { success: boolean, data?: T, error?: { code: string, message: string } }
```

---

### `AgentHttpRouter`
Framework-agnostic HTTP request router mapping endpoints to handlers.

```typescript
import { AgentHttpRouter } from '@goldlabelapps/agent-layer';

const router = new AgentHttpRouter({
  manifest,
  executor,
  knowledgeGraph,
  llmsTxt,
  basePath: '',
});

const response = await router.handleRequest('GET', '/.well-known/agent-layer.json');
```

---

## Utility Functions

### `createAgentManifest(options)`
Assembles an `AgentManifest` object from site metadata, registries, and knowledge graphs.

### `createAgentFetchHandler(options)`
Returns a standard Fetch API handler `(request: Request) => Promise<Response | null>` compatible with Next.js, Remix, Cloudflare Workers, and Deno.

### `createNodeHttpHandler(options)`
Returns a Node.js standard HTTP listener `(req: IncomingMessage, res: ServerResponse) => Promise<boolean>`.

### `toOpenAITools(registry)`
Transforms actions in a `CapabilityRegistry` into OpenAI tool definitions (`OpenAITool[]`).

### `toMcpTools(registry)`
Transforms actions in a `CapabilityRegistry` into Model Context Protocol tool definitions (`McpTool[]`).

### `generateLlmsTxt(options)`
Produces deterministic Markdown for `/llms.txt` according to the llms.txt standard.
