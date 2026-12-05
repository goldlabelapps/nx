---
title: OpenBook
description: "@goldlabelapps/templates"
icon: docs
tags: packages, templates, openbook, NX°
image: mumma
---

## OpenBook Template Documentation

> **Status**: Active Development  
> **Target Framework**: Next.js App Router  
> **Primary Config**: `nx.config.json` (`template.activeTemplate: "openbook"`)


## 1. Executive Summary & Concept

The **OpenBook Template** is a digital publication and interactive application template designed to bridge web-based literature, rich multimedia content, interactive widgets, and modern PWA capabilities.

Key principles:
- **Modular Content Schema**: Supports markdown/MDX content, structured chapters, and interactive components.
- **Config-Driven Architecture**: Managed dynamically via `nxConfig` (`nx.config.json` & `src/lib/nxConfig.ts`).
- **PWA & Offline First**: Out-of-the-box offline support, standalone display configuration, and theme customization.
- **Embedded CMS & Data Connect**: Flexible content source resolution (local Markdown files, Cloud Firestore `openbook_content`, or remote endpoints).

---

## 2. Configuration & Schema

The OpenBook template behavior is configured primarily via `nx.config.json`:

```json
{
  "template": {
    "activeTemplate": "openbook",
    "fallbackTemplate": "default"
  }
}
```

### TypeScript Helper Integration
Access template properties anywhere in the app via `templateConfig`:

```typescript
import { templateConfig, nxConfig } from "@/lib/nxConfig";

if (templateConfig.activeTemplate === "openbook") {
  // Execute OpenBook specific rendering logic
}
```

---

## 3. Template Architecture & Component Map

| Layer | Path / Location | Description |
|---|---|---|
| **Configuration** | `src/lib/nxConfig.ts` | Type-safe configuration loader for branding, themes, and template flags |
| **Routing** | `src/app/[...slug]/page.tsx` | Catch-all route for rendering dynamic OpenBook markdown pages and chapters |
| **Markdown Processing** | `src/app/api/markdown/` | API routes and utils for processing and parsing markdown content |
| **CMS Integration** | `nx.config.json` (`cms`) | Firestore integration for dynamic content collections (`openbook_content`) |
| **PWA & Manifest** | `src/app/manifest.ts` | PWA manifest generator linked to `pwaConfig` |

---

## 4. Development Task List & Documentation Roadmap

This checklist tracks template feature development and corresponding documentation updates.

### Phase 1: Core Foundation & Configuration
- [x] Configure `templateConfig` with `activeTemplate: "openbook"`
- [x] Define `nx.config.json` schema for OpenBook branding and metadata
- [x] Create initial `md/templates/openbook.md` living documentation task file

### Phase 2: Content Rendering & Chapter Navigation
- [ ] Document `[...slug]` dynamic route content resolution strategy
- [ ] Define MDX / Markdown component mapping (headers, callouts, carousels, footnotes)
- [ ] Document table of contents and progress reading indicators

### Phase 3: CMS & State Management
- [ ] Document Firestore CMS schema (`openbook_content`) for draft mode and dynamic publishing
- [ ] Document local storage fallback and offline reading caching

### Phase 4: Styling & Customization
- [ ] Document dark / light mode theme tokens (`theme.light` & `theme.dark`)
- [ ] Document custom contextual menu guidelines (`brand.contextMenu`)

---

## 5. Guidelines for Updating This Document

As new components, endpoints, or layout structures are added to the OpenBook template:
1. Update section **3 (Template Architecture & Component Map)** with new files or hooks.
2. Mark completed items in section **4 (Development Task List)**.
3. Add code snippets or usage examples under relevant sections.
