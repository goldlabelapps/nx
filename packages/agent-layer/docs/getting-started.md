# Getting Started

Learn how to install, configure, and expose your first agent-actionable endpoint using `@goldlabelapps/agent-layer`.

## Installation

Install the package using your preferred package manager:

```bash
pnpm add @goldlabelapps/agent-layer
```

Or with npm / yarn:

```bash
npm install @goldlabelapps/agent-layer
# or
yarn add @goldlabelapps/agent-layer
```

### Peer Dependencies & Runtimes

`@goldlabelapps/agent-layer` has zero runtime production dependencies. It runs seamlessly across:
- **Node.js** (v18.0.0+)
- **Next.js App Router & Pages Router**
- **Cloudflare Workers & Vercel Edge**
- **Deno & Bun**

---

## 5-Minute Quick Start

### 1. Define Knowledge & Capabilities

```typescript
import {
  KnowledgeGraph,
  CapabilityRegistry,
  createAgentManifest,
  createAgentFetchHandler,
} from '@goldlabelapps/agent-layer';

// 1. Create a Knowledge Graph
const knowledgeGraph = new KnowledgeGraph('CoursePlatform');

knowledgeGraph.addEntity({
  id: 'course:ai-engineering',
  type: 'Course',
  name: 'Agentic AI Engineering',
  attributes: {
    durationWeeks: 4,
    skillLevel: 'advanced',
  },
});

// 2. Register Executable Actions
const registry = new CapabilityRegistry();

registry.registerAction({
  name: 'enroll_student',
  description: 'Enrolls a student in a course by courseId.',
  parameters: [
    { name: 'courseId', type: 'string', description: 'Course identifier', required: true },
    { name: 'studentEmail', type: 'string', description: 'Student email address', required: true },
  ],
  handler: async (input) => {
    return {
      success: true,
      data: { enrollmentId: 'ENR-1002', status: 'confirmed' },
    };
  },
});

// 3. Assemble Agent Manifest
const manifest = createAgentManifest({
  name: 'Course Platform Gateway',
  description: 'AI-actionable course catalogue and enrollment system',
  baseUrl: 'https://courses.example.com',
  registry,
  knowledgeGraph,
});

// 4. Create Universal Fetch API Handler
export const agentHandler = createAgentFetchHandler({
  manifest,
  knowledgeGraph,
  llmsTxt: {
    site: { name: 'Course Platform Gateway', url: 'https://courses.example.com' },
  },
});
```

### 2. Mount in Next.js App Router

Create a catch-all route handler at `app/api/agent/[...slug]/route.ts`:

```typescript
// app/api/agent/[...slug]/route.ts
import { agentHandler } from '@/lib/agent-layer';

export async function GET(request: Request) {
  const response = await agentHandler(request);
  return response || new Response('Not found', { status: 404 });
}

export async function POST(request: Request) {
  const response = await agentHandler(request);
  return response || new Response('Not found', { status: 404 });
}
```

Now, visiting `https://courses.example.com/.well-known/agent-layer.json` or `/api/agent/knowledge` yields structured knowledge, while `/api/agent/execute` handles incoming POST action executions.
