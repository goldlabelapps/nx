import {
  createAgentFetchHandler,
  createAgentManifest,
  CapabilityRegistry,
  KnowledgeGraph,
} from '@goldlabelapps/agent-layer';

// Instantiate domain dependencies
const knowledgeGraph = new KnowledgeGraph('Ecommerce');
const registry = new CapabilityRegistry();

const manifest = createAgentManifest({
  name: 'Ecommerce Agent Gateway',
  description: 'Exposes product catalog and inventory availability to agents',
  baseUrl: 'https://shop.example.com',
  registry,
  knowledgeGraph,
});

const handler = createAgentFetchHandler({
  manifest,
  knowledgeGraph,
  llmsTxt: {
    site: { name: 'Ecommerce Agent Gateway', url: 'https://shop.example.com' },
  },
});

/**
 * Universal Next.js App Router route handler.
 * Wire this inside `app/api/agent/[...slug]/route.ts` or individual route files.
 */
export async function GET(request: Request): Promise<Response> {
  const response = await handler(request);
  return response || new Response('Not found', { status: 404 });
}

export async function POST(request: Request): Promise<Response> {
  const response = await handler(request);
  return response || new Response('Not found', { status: 404 });
}
