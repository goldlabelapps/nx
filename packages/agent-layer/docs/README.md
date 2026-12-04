# @goldlabelapps/agent-layer Documentation

Welcome to the comprehensive documentation for `@goldlabelapps/agent-layer`, a TypeScript library designed to make web applications, APIs, and domain content machine-actionable for autonomous AI agents.

## Table of Contents

| Document | Description |
| :--- | :--- |
| [Getting Started](./getting-started.md) | Installation, environment setup, and your first agent layer in 5 minutes. |
| [Architecture & Mental Model](./architecture.md) | The 4-pillar architectural foundation: Knowledge, Capabilities, Adapters, Endpoints. |
| [Knowledge Graph](./knowledge-graph.md) | Modeling domain entities, explicit relationships, constraints, and provenance. |
| [Capabilities & Actions](./capabilities-and-actions.md) | Declaring machine-executable actions, parameter validation, and execution handlers. |
| [Protocol Adapters](./protocol-adapters.md) | Exporting capabilities into OpenAI function definitions and Model Context Protocol (MCP) tools. |
| [HTTP & Endpoints](./http-and-endpoints.md) | Mounting standard endpoints (`/.well-known/agent-layer.json`, `/llms.txt`, `/api/agent/*`) across Next.js and Node.js. |
| [Agentic AI Engineering](./agentic-usage.md) | Directives for pointing Antigravity or autonomous coding agents at this package. |
| [Antigravity & Copilot Architectural Study](./antigravity_copilot.md) | In-depth comparative analysis of agent execution modes, planning artifacts, and permission gating. |

---

## Core Philosophy: From AI-Readable to AI-Actionable

Traditional SEO was engineered for human reading and click-through navigation. Large Language Models and autonomous coding agents need more than text parsing: they require structured facts, relation graphs, parameter schemas, and callable execution endpoints.

`@goldlabelapps/agent-layer` bridges this gap:

```
┌────────────────────────────────────────────────────────┐
│ 1. KNOWLEDGE GRAPH                                     │
│    Entities, Relationships, Provenance                 │
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 2. CAPABILITY REGISTRY                           │  │
│  │    Callable Actions, Schema Validation           │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                             │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 3. PROTOCOL ADAPTERS                             │  │
│  │    MCP Tools, OpenAI Function Tools              │  │
│  └──────────────────────────────────────────────────┘  │
│                          │                             │
│                          ▼                             │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 4. HTTP & DISCOVERY ENDPOINTS                    │  │
│  │    /.well-known/agent-layer.json, /llms.txt      │  │
│  └──────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────┘
```
