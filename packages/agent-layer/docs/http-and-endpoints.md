# HTTP & Endpoints

`@goldlabelapps/agent-layer` provides framework-agnostic routers and handlers to serve discovery and action execution endpoints over standard HTTP.

## Standard Endpoint Paths

- `/.well-known/agent-layer.json`: Machine-readable agent manifest.
- `/llms.txt`: Text file summary conforming to the llms.txt standard.
- `/api/agent/knowledge`: Serialized knowledge graph.
- `/api/agent/execute`: Action execution dispatcher.

---

## Universal Fetch API Handler (`createAgentFetchHandler`)

Compatible with Next.js App Router, Cloudflare Workers, Remix, and Deno:

```typescript
import {
  createAgentFetchHandler,
  createAgentManifest,
  CapabilityRegistry,
  KnowledgeGraph,
  AgentExecutor,
} from '@goldlabelapps/agent-layer';

const knowledgeGraph = new KnowledgeGraph('Logistics');
const registry = new CapabilityRegistry();
const executor = new AgentExecutor(registry);

const manifest = createAgentManifest({
  name: 'Logistics Agent Layer',
  description: 'AI-actionable freight booking system',
  baseUrl: 'https://api.logistics.example.com',
  registry,
  knowledgeGraph,
});

export const agentFetchHandler = createAgentFetchHandler({
  manifest,
  executor,
  knowledgeGraph,
  llmsTxt: {
    site: {
      name: 'Logistics Agent Layer',
      url: 'https://api.logistics.example.com',
    },
  },
});
```

### Next.js Route Integration

```typescript
// app/api/agent/[...slug]/route.ts
import { agentFetchHandler } from '@/lib/agent-layer';

export async function GET(request: Request) {
  const response = await agentFetchHandler(request);
  return response || new Response('Not found', { status: 404 });
}

export async function POST(request: Request) {
  const response = await agentFetchHandler(request);
  return response || new Response('Not found', { status: 404 });
}
```

---

## Node.js HTTP Server (`createNodeHttpHandler`)

Compatible with Express, Fastify, or raw `node:http`:

```typescript
import http from 'node:http';
import { createNodeHttpHandler } from '@goldlabelapps/agent-layer';

const nodeHandler = createNodeHttpHandler({
  manifest,
  executor,
  knowledgeGraph,
});

const server = http.createServer(async (req, res) => {
  const handled = await nodeHandler(req, res);
  if (!handled) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
  }
});

server.listen(3000, () => {
  console.log('Agent Layer listening on http://localhost:3000');
});
```

---

## `generateLlmsTxt`

Generates deterministic Markdown conforming to the `/llms.txt` format:

```typescript
import { generateLlmsTxt } from '@goldlabelapps/agent-layer';

const content = generateLlmsTxt({
  site: {
    name: 'Acme API',
    description: 'Autonomous financial services gateway',
    url: 'https://api.acme.example.com',
  },
  sections: [
    {
      title: 'Agent Endpoints',
      resources: [
        { title: 'Agent Manifest', url: '/.well-known/agent-layer.json' },
        { title: 'Knowledge Graph', url: '/api/agent/knowledge' },
        { title: 'Execute Actions', url: '/api/agent/execute' },
      ],
    },
  ],
});
```
