---
order: 30
title: Developer Guide
description: 
category: Developer Guide
icon: ai
tags: ["engineering", "developer-guide", "monorepo", "architecture"]
image: ai
---

Monorepo structure, package boundaries, and architecture model for NX°.

## Purpose

This guide is the practical handover for developers building on NX°.

It explains:

- where the product code lives
- how the workspace is structured
- how apps, packages, and shared runtime layers fit together
- how to validate changes before shipping

## The 5 Ws for a Developer

### What am I looking at?

A Turborepo-managed monorepo with Next.js applications and shared packages:

- `apps/nx` -> config-driven Next.js application
- `packages/theme` -> reusable UI, tokens, and component primitives
- `packages/uberedux` -> shared state and provider patterns

### Why is it organized this way?

To keep shared product logic, design systems, and delivery infrastructure reusable while preserving clear boundaries between customer-facing surfaces and internal tools.

### Who works in which area?

- reusable UI and theme: `packages/theme`
- shared state/runtime patterns: `packages/uberedux`

### Where are the critical boundaries?

- customer-facing apps vs admin app
- shared runtime layers vs app-specific features
- package exports vs app-level composition
- API routes vs client-side experience layers

### When should I care about each layer?

- cross-app UI primitives: `packages/theme`
- shared state and runtime plumbing: `packages/uberedux`

## Repository Map

### Root

- `package.json` -> workspace scripts and versions
- `pnpm-workspace.yaml` -> workspace membership
- `turbo.json` -> task orchestration
- `apps/` -> deployable product surfaces
- `packages/` -> shared product infrastructure

### NX App: `apps/nx`

Main roots:

- `src/` -> Next.js 16 App Router application
- `public/` -> static assets, icons, markdown documentation

Common commands:

- `pnpm --filter nx dev`
- `pnpm --filter nx test`
- `pnpm dev nx`

### Shared Packages

#### `packages/theme`

Purpose:

- design tokens
- reusable components
- stories and visual references
- UI foundations for the wider platform

#### `packages/uberedux`

Purpose:

- shared state hooks and provider patterns
- app-wide state composition
- scalable Redux/Uberedux integration

## Architecture Model

### Product Composition

The platform is designed to support multiple product surfaces from one shared codebase:

- a public experience for audiences and customers
- shared UI and infrastructure to keep apps consistent

## Data and API Surfaces

### Application APIs

Application API handlers are implemented under the relevant app's `app/api` directory.

These layers are where integrations, content delivery, and operational endpoints live.

## External Integrations

- Next.js and React
- Firebase and Supabase-ready patterns
- Vercel deployment support
- shared design-system storytelling and Storybook workflows

## Validation and Shipping

Use these checks before shipping meaningful changes:

- `pnpm lint`
- `pnpm type-check`
- `pnpm build`

App-level checks:

- `pnpm --filter nx test`
- `pnpm --dir apps/nx typecheck`

## Recommended Onboarding Sequence

1. Read `/developer` Overview
2. Read `/developer/installation`
3. Read `/developer/developer-guide`
4. Read `/developer/environment-variables`
5. Read `/developer/testing-strategy`

## First Places to Inspect for Common Tasks

NX workspace:

- `apps/nx/src`

Shared UI & Design System:

- `packages/theme/src`

Shared state & runtime plumbing:

- `packages/uberedux/src`

## Read Next

- [Testing Strategy](./testing-strategy.md)
- [Environment Variables](./environment-variables.md)
