# Agentic AI Engineering & Antigravity Usage

This guide details how autonomous coding agents (Google Antigravity, Claude Code, Cursor) can be pointed at `@goldlabelapps/agent-layer` to inspect, generate, and verify machine-actionable web capabilities.

## Pointing Antigravity at the Package

When you point Google Antigravity or any agent at `@goldlabelapps/agent-layer`, the agent automatically discovers the package capabilities through built-in agentic configurations:

1. **Root `SKILL.md` & NPM Exports**:
   - The root `SKILL.md` is exported under `./SKILL.md` in `package.json`.
   - Any agent inspecting the package index immediately discovers the mental model, API exports, and quick recipes.

2. **Antigravity Customization Directory (`.agents/skills/agent-layer/`)**:
   - Contains the primary skill definition `SKILL.md` with descriptive YAML frontmatter.
   - Includes runnable `examples/` (`FullServerSetup.ts`, `McpOpenAiAdapters.ts`, `NextjsRouteHandler.ts`).
   - Includes modular `references/` (`api-reference.md`, `manifest-and-endpoints.md`, `schema-and-types.md`).

3. **Workspace Directives (`AGENTS.md`)**:
   - Enforces non-negotiable invariants: structured knowledge graph integrity, explicit action parameter validation, standards-compliant JSON Schema outputs, and British English formatting.

---

## The Autonomous Implementation Sequence

When an agent receives an instruction such as:
> *"Make our booking API actionable for AI agents with a knowledge graph and llms.txt discovery."*

The agent executes a 5-step operational protocol:

### Step 1: Domain Modeling
The agent populates a `KnowledgeGraph` with domain entities, semantic relations, and operating constraints:
```typescript
const graph = new KnowledgeGraph('Bookings');
graph.addEntity({ id: 'room:suite', type: 'Room', attributes: { capacity: 4 } });
```

### Step 2: Action Definition & Validation
The agent creates actions in a `CapabilityRegistry` with explicit typed parameters and a handler:
```typescript
registry.registerAction({
  name: 'reserve_room',
  description: 'Reserves a room for specified dates',
  parameters: [
    { name: 'roomId', type: 'string', description: 'Room ID', required: true },
    { name: 'guestEmail', type: 'string', description: 'Guest email', required: true }
  ],
  handler: async (input) => { ... }
});
```

### Step 3: Protocol Conversion
The agent converts registered capabilities into OpenAI or MCP formats for consumer agents:
```typescript
const tools = toMcpTools(registry);
```

### Step 4: Endpoint Mounting & Manifest Assembly
The agent constructs the `AgentManifest` and `llms.txt`, mounting them via `createAgentFetchHandler`:
```typescript
const manifest = createAgentManifest({ name: 'Booking Gateway', registry, knowledgeGraph: graph });
const handler = createAgentFetchHandler({ manifest, knowledgeGraph });
```

### Step 5: Verification & Safety Gate
The agent validates the deliverable against technical invariants:
- **Schema Validation Check**: Verifies missing or malformed parameters trigger 400 validation errors.
- **Type Safety**: Verifies `pnpm run type-check` (`tsc --noEmit`) passes with zero errors.
- **Lint Gate**: Verifies `pnpm lint` (`eslint .`) passes cleanly.

---

## Recommended Prompts for Mission Commanders

You can instruct Antigravity or any agent with high-level directives:

```text
Expose an agentic layer for our rental car fleet using @goldlabelapps/agent-layer:
- Add a KnowledgeGraph containing vehicle categories and pickup hubs.
- Register an action 'get_quote' with pickupDate, returnDate, and categoryId.
- Mount createAgentFetchHandler to serve /.well-known/agent-layer.json and /llms.txt.
```

The agent will consult `.agents/skills/agent-layer/` and generate the complete implementation.
