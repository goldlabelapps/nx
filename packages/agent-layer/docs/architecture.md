# Architecture & Mental Model

Understand the architectural foundation and execution lifecycle of `@goldlabelapps/agent-layer`.

## The Four Pillars

The library operates on four distinct layers:

```
┌────────────────────────────────────────────────────────┐
│ 1. KNOWLEDGE LAYER                                     │
│    Entities, Relations, Constraints, Provenance        │
├────────────────────────────────────────────────────────┤
│ 2. CAPABILITY LAYER                                    │
│    Actions, Parameters, Validation, Handlers           │
├────────────────────────────────────────────────────────┤
│ 3. PROTOCOL ADAPTER LAYER                              │
│    JSON Schema, OpenAI Tools, MCP Manifests            │
├────────────────────────────────────────────────────────┤
│ 4. HTTP & DISCOVERY LAYER                              │
│    Manifests, llms.txt, REST Execution Routing         │
└────────────────────────────────────────────────────────┘
```

---

## 1. The Knowledge Layer (`KnowledgeGraph`)
Instead of forcing agents to parse ambiguous HTML or Markdown, domain knowledge is organized as an entity-relation graph:
- **`AgentEntity`**: Core data nodes (`id`, `type`, `name`, `attributes`, `provenance`).
- **`EntityRelation`**: Typed directional edges (`subjectId`, `predicate`, `objectId`).
- **`KnowledgeConstraint`**: Validation boundaries and rules (`field`, `operator`, `value`).

---

## 2. The Capability Layer (`CapabilityRegistry` & `AgentExecutor`)
Declares actions that an agent is authorized to invoke on behalf of a user:
- **`AgentAction`**: Action metadata, input parameters, and executable handler.
- **`ActionParameter`**: Typed parameter specification with mandatory flags and default values.
- **`AgentExecutor`**: Enforces strict runtime validation via `validateActionInput` before invoking handlers.

---

## 3. The Protocol Adapter Layer
Bridges internal registry formats into standard formats expected by major AI agent toolchains:
- **OpenAI Tool Calling**: Output conforming to OpenAI's function calling schema (`toOpenAITools`).
- **Model Context Protocol (MCP)**: Standard tool definitions consumable by Anthropic Claude and MCP servers (`toMcpTools`).
- **Raw JSON Schema**: Standalone JSON Schema objects (`toJsonSchema`).

---

## 4. The HTTP & Discovery Layer
Exposes standard web touchpoints:
- `/.well-known/agent-layer.json`: Comprehensive capability and identity manifest.
- `/llms.txt`: Standardized text file for crawler discovery and summarization.
- `/api/agent/knowledge`: Serialized knowledge graph query endpoint.
- `/api/agent/execute`: Action execution dispatcher.
