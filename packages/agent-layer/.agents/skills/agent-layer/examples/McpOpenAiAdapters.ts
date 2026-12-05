import {
  CapabilityRegistry,
  toOpenAITools,
  toMcpTools,
  type AgentAction,
} from '@goldlabelapps/agent-layer';

/**
 * Example demonstrating export of CapabilityRegistry actions
 * into OpenAI tool calling schemas and Model Context Protocol (MCP) formats.
 */
export function exportProtocolAdapters() {
  const registry = new CapabilityRegistry();

  const searchArticlesAction: AgentAction = {
    name: 'search_articles',
    description: 'Search documentation articles by query and tag filter.',
    parameters: [
      { name: 'query', type: 'string', description: 'Search term or keyword', required: true },
      { name: 'tag', type: 'string', description: 'Filter by category tag', required: false },
      { name: 'limit', type: 'number', description: 'Maximum results to return', required: false, defaultValue: 10 },
    ],
    handler: async (input) => {
      return {
        success: true,
        data: {
          results: [{ title: 'Getting Started with Agent Layers', url: '/docs/start' }],
          total: 1,
          query: input.query,
        },
      };
    },
  };

  registry.registerAction(searchArticlesAction);

  // 1. Convert to OpenAI function calling tools:
  const openAiTools = toOpenAITools(registry);

  // 2. Convert to Model Context Protocol (MCP) tool format:
  const mcpTools = toMcpTools(registry);

  return {
    openAiTools,
    mcpTools,
  };
}
