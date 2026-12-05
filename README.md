<a href="https://nx.goldlabel.pro/"><img src="apps/nx/public/svg/favicon.svg" alt="Modern NX" width="64" height="64" /></a>

# Modern NX

> Open Source NextJS starter for agentic engineers

An agent-native Next.js monorepo. Designed for use with coding assistants such as Google Antigravity, GitHub Copilot, and Cursor. Conforms to [Government Standards](https://github.com/goldlabelapps/government-standard).

## Foundational governance, security, and hygiene baseline.

- [AGENTS.md](AGENTS.md): Operational directives, UK Government AI Standards (CDDO, GDS, NCSC), defensive security boundaries, and monorepo invariants.
- [.agents/rules/government-standards.md](.agents/rules/government-standards.md): Normative control matrix (`GS-AI-DATA-02`, `GS-AI-CODE-02`, `GS-AI-CODE-03`, `GS-AI-LOG-01`, `NCSC-AI-01`, `NCSC-SC-01`, `GDS-A11Y-01`).
- [.github/copilot-instructions.md](.github/copilot-instructions.md): Pair-programmer instructions for AI assistants.
- [.github/workflows/security-gate.yml](.github/workflows/security-gate.yml): GitHub Actions workflow template for the hygiene gate (currently commented out).
- [scripts/verify-hygiene.py](scripts/verify-hygiene.py): Python 3 runner that scans for hardcoded secrets and verifies internal Markdown links.
- [scripts/setup-hooks.sh](scripts/setup-hooks.sh): Installs a local `.git/hooks/pre-commit` hook to run the hygiene check on staged files.

