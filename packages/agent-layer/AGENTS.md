# Agent Directives: @goldlabelapps/agent-layer

This document establishes operational directives and development invariants for AI agents (including Google Antigravity, Claude Code, and Cursor) authoring or integrating with `@goldlabelapps/agent-layer`.

## Core Invariants

1. **Structured Knowledge Graph Integrity**:
   - Entities added to `KnowledgeGraph` must specify a unique `id`, an explicit `type`, and structured `attributes`.
   - Relationships must link valid `subjectId` and `objectId` entities using semantic predicate verbs (e.g. `provides_service`, `applies_to`).
   - Avoid embedding raw unparsed natural language blobs in entity attributes; preserve structured key-value semantics.

2. **Action Parameter Validation**:
   - Every `AgentAction` exposed through `CapabilityRegistry` must declare explicit parameter definitions in `parameters: ActionParameter[]`.
   - Handlers must be executed via `AgentExecutor` or validate inputs using `validateActionInput` before invoking domain logic.
   - Handlers must return standardized `ActionResult<T>` structures containing `{ success: boolean, data?: T, error?: ... }`.

3. **Protocol Adapter Standards**:
   - Tools converted via `toOpenAITools` and `toMcpTools` must generate valid JSON Schema object structures with explicit `type: 'object'` root definitions.
   - Never emit unstructured string schemas for tools requiring named arguments.

4. **HTTP Endpoint Contract**:
   - Manifest endpoints must serve valid `AgentManifest` JSON at `/.well-known/agent-layer.json`.
   - Agent discovery documents must serve UTF-8 plain text at `/llms.txt`.
   - Execution endpoints at `/api/agent/execute` must handle POST requests, validate JSON payloads, and return appropriate status codes (200 for execution responses, 400 for invalid JSON or validation errors, 404 for unknown actions).

5. **Writing Voice & Documentation**:
   - Use British English exclusively for code comments, documentation, and user-facing copy (e.g. *optimised*, *behaviour*, *customise*).
   - Never use em-dashes. Use full stops, colons, or commas.
