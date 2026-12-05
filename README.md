<a href="https://nx.goldlabel.pro/"><img src="apps/nx/public/svg/favicon.svg" alt="Modern NX" width="64" height="64" /></a>

# Modern NX

> Open Source Next.js starter for agentic engineers

An agent-native Next.js monorepo built with Turborepo and pnpm. Designed for use with coding assistants such as Google Antigravity, GitHub Copilot, and Cursor, and aligned with [Government Standards](https://github.com/goldlabelapps/government-standard).

## Monorepo Structure

- [apps/nx](apps/nx): Next.js 16 application (`nx`) with config-driven branding, Markdown documentation routes, PWA support, and agent endpoints.
- [packages/agent-layer](packages/agent-layer): Agentic web layer (`@goldlabelapps/agent-layer`) for `/llms.txt`, knowledge graphs, capability registries, and protocol adapters.
- [packages/flash](packages/flash): React and TypeScript timeline/MovieClip animation library (`@goldlabelapps/flash`).
- [packages/theme](packages/theme): Shared design tokens, UI primitives, and layout components (`@goldlabelapps/theme`).
- [packages/uberedux](packages/uberedux): Shared Redux store, provider, and navigation hooks (`@goldlabelapps/uberedux`).

## Prerequisites

- Node.js `>=20 <25` (`.nvmrc` specifies `24`)
- `pnpm@9.15.4`

## Quickstart

```bash
git clone https://github.com/goldlabelapps/nx.git
cd nx
pnpm install
pnpm dev
```

## Scripts

Run from the repository root:

- `pnpm dev`: Start the `nx` Next.js development server.
- `pnpm build`: Build all workspace packages and apps via Turborepo.
- `pnpm lint`: Run ESLint across all packages and apps.
- `pnpm type-check`: Run TypeScript type checking across all packages and apps.
- `pnpm test`: Run unit tests across all packages and apps.
- `pnpm run ci`: Run lint, type-check, test, and build in sequence.

## Governance, Security, and Hygiene Baseline

- [AGENTS.md](AGENTS.md): Operational directives, UK Government AI Standards (CDDO, GDS, NCSC), defensive security boundaries, and monorepo invariants.
- [.agents/rules/government-standards.md](.agents/rules/government-standards.md): Normative control matrix (`GS-AI-DATA-02`, `GS-AI-CODE-02`, `GS-AI-CODE-03`, `GS-AI-LOG-01`, `NCSC-AI-01`, `NCSC-SC-01`, `GDS-A11Y-01`).
- [.github/copilot-instructions.md](.github/copilot-instructions.md): Pair-programmer instructions for AI assistants.
- [.github/workflows/security-gate.yml](.github/workflows/security-gate.yml): GitHub Actions workflow template for the hygiene gate (currently commented out).
- [scripts/verify-hygiene.py](scripts/verify-hygiene.py): Python 3 runner that scans for hardcoded secrets and verifies internal Markdown links.
- [scripts/setup-hooks.sh](scripts/setup-hooks.sh): Installs a local `.git/hooks/pre-commit` hook to run the hygiene check on staged files.

Run the hygiene check manually at any time:

```bash
python3 scripts/verify-hygiene.py
```

## Licence

Released under the [MIT Licence](LICENSE).
