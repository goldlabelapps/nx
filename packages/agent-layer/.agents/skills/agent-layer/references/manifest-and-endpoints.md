# Manifest and Endpoints Specification

Specification for standard agent-layer discovery and execution endpoints.

## Standard Endpoint Table

| Endpoint | Method | Content-Type | Purpose |
| :--- | :--- | :--- | :--- |
| `/.well-known/agent-layer.json` | `GET` | `application/json` | Primary manifest exposing site identity, knowledge domain, and capabilities. |
| `/llms.txt` | `GET` | `text/plain; charset=utf-8` | Agent and crawler summary conforming to the llms.txt standard. |
| `/api/agent/knowledge` | `GET` | `application/json` | Serialized knowledge graph entities, relations, and constraints. |
| `/api/agent/execute` | `POST` | `application/json` | Invocation endpoint for registered actions. |

---

## 1. `/.well-known/agent-layer.json`

The manifest payload conforms to `AgentManifest`:

```json
{
  "specVersion": "1.0.0",
  "name": "Acme Logistics",
  "description": "Agent-actionable freight booking and quote calculator",
  "baseUrl": "https://logistics.example.com",
  "provider": {
    "name": "Acme Corp",
    "url": "https://example.com"
  },
  "knowledge": {
    "domainName": "FreightLogistics",
    "entityTypes": ["Warehouse", "Carrier", "Route"]
  },
  "capabilities": {
    "capabilities": [],
    "standaloneActions": [
      {
        "name": "calculate_shipping",
        "description": "Calculates estimated shipping rates",
        "parameters": [
          { "name": "weightKg", "type": "number", "description": "Weight", "required": true }
        ]
      }
    ]
  }
}
```

---

## 2. `/llms.txt`

Conforms to standard llms.txt markdown:

```markdown
# Acme Logistics

> Agent-actionable freight booking and quote calculator

## Agent Endpoints
- [Agent Manifest](https://logistics.example.com/.well-known/agent-layer.json): Core agent capability manifest
- [Execution Endpoint](https://logistics.example.com/api/agent/execute): Action dispatch endpoint
```

---

## 3. `/api/agent/execute`

### Request Format
```http
POST /api/agent/execute HTTP/1.1
Content-Type: application/json

{
  "action": "calculate_shipping",
  "parameters": {
    "weightKg": 45
  }
}
```

### Response Format (Success: HTTP 200)
```json
{
  "success": true,
  "data": {
    "quoteGbp": 140.50,
    "transitDays": 2
  }
}
```

### Response Format (Validation Error: HTTP 400)
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Action input validation failed.",
    "details": ["Missing required parameter: 'weightKg'"]
  }
}
```
