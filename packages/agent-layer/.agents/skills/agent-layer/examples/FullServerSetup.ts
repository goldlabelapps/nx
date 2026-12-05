import {
  KnowledgeGraph,
  CapabilityRegistry,
  AgentExecutor,
  createAgentManifest,
  createAgentFetchHandler,
  generateLlmsTxt,
  type AgentAction,
} from '@goldlabelapps/agent-layer';

/**
 * Complete example initializing a domain KnowledgeGraph,
 * CapabilityRegistry, AgentExecutor, and an HTTP Fetch handler.
 */
export function setupFullAgentLayer() {
  // 1. Domain Knowledge Graph
  const knowledgeGraph = new KnowledgeGraph('CloudHosting');

  knowledgeGraph.addEntity({
    id: 'region:eu-west-1',
    type: 'DatacenterRegion',
    name: 'Europe (London)',
    attributes: {
      latencyMs: 12,
      compliance: ['GDPR', 'ISO27001'],
      supportedTiers: ['standard', 'pro', 'dedicated'],
    },
  });

  knowledgeGraph.addEntity({
    id: 'plan:pro-cluster',
    type: 'HostingPlan',
    name: 'Pro Cluster',
    attributes: {
      vCpu: 8,
      ramGb: 32,
      monthlyPriceGbp: 120,
    },
  });

  knowledgeGraph.addRelation({
    subjectId: 'plan:pro-cluster',
    predicate: 'available_in',
    objectId: 'region:eu-west-1',
  });

  // 2. Capability Registry & Actions
  const registry = new CapabilityRegistry();

  const deployClusterAction: AgentAction = {
    name: 'deploy_cluster',
    description: 'Deploys a managed hosting cluster in the specified datacenter region.',
    parameters: [
      { name: 'planId', type: 'string', description: 'ID of hosting plan', required: true },
      { name: 'regionId', type: 'string', description: 'Target datacenter region ID', required: true },
      { name: 'instanceName', type: 'string', description: 'Human-readable instance identifier', required: true },
    ],
    handler: async (input) => {
      const plan = knowledgeGraph.getEntity(String(input.planId));
      if (!plan) {
        return {
          success: false,
          error: { code: 'INVALID_PLAN', message: `Plan '${String(input.planId)}' not recognized.` },
        };
      }

      return {
        success: true,
        data: {
          deploymentId: 'dep-99412',
          status: 'provisioning',
          estimatedReadySeconds: 45,
        },
      };
    },
  };

  registry.registerAction(deployClusterAction);

  // 3. Executor
  const executor = new AgentExecutor(registry);

  // 4. Manifest
  const manifest = createAgentManifest({
    name: 'Cloud Hosting Agent Layer',
    description: 'Agentic API for inspecting datacenter regions and deploying clusters',
    baseUrl: 'https://cloud.example.com',
    registry,
    knowledgeGraph,
  });

  // 5. llms.txt Configuration
  const llmsTxt = generateLlmsTxt({
    site: {
      name: 'Cloud Hosting Agent Layer',
      description: 'Autonomous hosting management and provisioning API',
      url: 'https://cloud.example.com',
    },
    sections: [
      {
        title: 'Agent Endpoints',
        resources: [
          { title: 'Agent Layer Manifest', url: '/.well-known/agent-layer.json' },
          { title: 'Knowledge Graph API', url: '/api/agent/knowledge' },
          { title: 'Action Execution API', url: '/api/agent/execute' },
        ],
      },
    ],
  });

  // 6. Fetch API Handler
  const fetchHandler = createAgentFetchHandler({
    manifest,
    executor,
    knowledgeGraph,
    llmsTxt,
  });

  return {
    knowledgeGraph,
    registry,
    executor,
    manifest,
    fetchHandler,
  };
}
