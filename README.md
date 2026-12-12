# BlokWerk Studio · MODUL® Berlin Flagship & Headless CMS

Live Demo: https://blokwerk-studio.vercel.app

Portfolio: https://www.devdivo.my.id

## Overview

Apple-inspired DACH hardware storefront (MODUL® Berlin) powered by a Storyblok-compatible Visual CMS, schema validation (`Zod`), live `/admin` split-pane visual editor, asset upload store, and strict zero-CLS UI.

## Stack & Modules

- **Core Stack:** Next.js 15, React 19, TypeScript, @storyblok/react, Tailwind CSS, Zod, Vitest, Playwright
- **Key Modules:** Public Storefront (`/`, `/produkte`, `/tech-specs`), Hardware Configurator & Bag Drawer, `/admin` Visual Editor with Undo/Redo & Diff Drawer, CMS X-Ray Overlay

## Local Development & Verification

```bash
npm install
npm run dev         # Start local development server
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint verification
npm run test        # Vitest unit tests
npm run build       # Production Next.js build
npm run test:e2e    # Playwright end-to-end tests
```

---

Copyright (c) 2026 Divo Tarjono (devdivo.my.id)