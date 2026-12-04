# Protocol Adapters

`@goldlabelapps/agent-layer` includes built-in adapters that translate internal `CapabilityRegistry` actions into standard tool definitions for external agent frameworks.

## Adapters Overview

| Function | Output Format | Target Ecosystem |
| :--- | :--- | :--- |
| `toOpenAITools(registry)` | `OpenAITool[]` | OpenAI Assistants API, ChatGPT Functions, LangChain |
| `toMcpTools(registry)` | `McpTool[]` | Anthropic Claude Desktop, Model Context Protocol servers |
| `toJsonSchema(parameters)` | `JsonSchemaObject` | General OpenAPI, JSON Schema validators |

---

## OpenAI Function Calling Adapter

To expose capabilities to OpenAI's function calling API:

```typescript
import { toOpenAITools, CapabilityRegistry } from '@goldlabelapps/agent-layer';

const registry = new CapabilityRegistry();
// ... register actions ...

const openAiTools = toOpenAITools(registry);
```

### Generated Schema Structure

```json
[
  {
    "type": "function",
    "function": {
      "name": "calculate_fare",
      "description": "Calculates the total passenger fare based on origin, destination, and travel class.",
      "parameters": {
        "type": "object",
        "properties": {
          "originStation": {
            "type": "string",
            "description": "3-letter station code for departure"
          },
          "destStation": {
            "type": "string",
            "description": "3-letter station code for arrival"
          }
        },
        "required": ["originStation", "destStation"]
      }
    }
  }
]
```

Pass this array directly into OpenAI client requests:
```typescript
const response = await openai.chat.completions.create({
  model: 'gpt-4o',
  messages: [...],
  tools: openAiTools,
});
```

---

## Model Context Protocol (MCP) Adapter

To expose your actions in an MCP server (such as an Antigravity MCP server or Claude Desktop):

```typescript
import { toMcpTools, CapabilityRegistry } from '@goldlabelapps/agent-layer';

const registry = new CapabilityRegistry();
// ... register actions ...

const mcpTools = toMcpTools(registry);
```

### Generated Schema Structure

```json
[
  {
    "name": "calculate_fare",
    "description": "Calculates the total passenger fare based on origin, destination, and travel class.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "originStation": {
          "type": "string",
          "description": "3-letter station code for departure"
        }
      },
      "required": ["originStation"]
    }
  }
]
```

Use this directly in `ListToolsResult` handler within `@modelcontextprotocol/sdk`.
