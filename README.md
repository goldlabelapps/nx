# NX°

> 100% Free & Open Source. Built for humans & AI pair programmers alike.

NX° is an agent-native Next.js monorepo starter licensed under the [MIT License](LICENSE) (Copyright 2026 Goldlabel Apps Ltd). It is designed for AI coding assistants such as Google Antigravity, GitHub Copilot, and Cursor.

## Current Repository State

This repository currently contains the foundational governance, security, and hygiene baseline. Application workspaces (`apps/`, `packages/`, and `package.json`) have not yet been scaffolded.

### Repository Structure

- [AGENTS.md](AGENTS.md): Operational directives, UK Government AI Standards (CDDO, GDS, NCSC), defensive security boundaries, and monorepo invariants.
- [.agents/rules/government-standards.md](.agents/rules/government-standards.md): Normative control matrix (`GS-AI-DATA-02`, `GS-AI-CODE-02`, `GS-AI-CODE-03`, `GS-AI-LOG-01`, `NCSC-AI-01`, `NCSC-SC-01`, `GDS-A11Y-01`).
- [.github/copilot-instructions.md](.github/copilot-instructions.md): Pair-programmer instructions for AI assistants.
- [.github/workflows/security-gate.yml](.github/workflows/security-gate.yml): GitHub Actions workflow template for the hygiene gate (currently commented out).
- [scripts/verify-hygiene.py](scripts/verify-hygiene.py): Python 3 runner that scans for hardcoded secrets and verifies internal Markdown links.
- [scripts/setup-hooks.sh](scripts/setup-hooks.sh): Installs a local `.git/hooks/pre-commit` hook to run the hygiene check on staged files.
- [.gitignore](.gitignore): Exclusion rules for credentials, agent scratchpads, and Node.js/Python build artifacts.
- [LICENSE](LICENSE): MIT License.

## Hygiene & Security Verification

Install the local pre-commit hook:

```bash
bash scripts/setup-hooks.sh
```

Run the workspace hygiene audit manually:

```bash
# Full audit (secrets and internal links)
python3 scripts/verify-hygiene.py

# Staged files only
python3 scripts/verify-hygiene.py --staged

# Machine-readable JSON output
python3 scripts/verify-hygiene.py --json
```
