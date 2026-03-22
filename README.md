# Step-Based No-Code Browser Automation Builder MVP

Electron desktop app MVP for building command-based browser automation flows with React, TypeScript, Tailwind, Zustand, Zod, React Hook Form, and Playwright.

## Architecture
- `apps/desktop`: Electron shell + React renderer
- `packages/shared-types`: canonical domain types and factories
- `packages/flow-schema`: Zod schemas and validators
- `packages/command-registry`: command metadata, schemas, form fields, defaults
- `packages/runtime-engine`: adapter-based flow execution
- `packages/browser-adapter`: Playwright browser implementation
- `packages/automation-core`: adapter interfaces + mobile stub
- `packages/ui`: placeholder shared UI exports for future extraction

## Key product areas
- Project toolbar (new, open, save, save as, import, export)
- Command Library
- Step List / Flow Editor
- Step Inspector
- Run Console
- Flow JSON Preview
- Adapter-ready Runtime Engine

## Shell commands
```bash
pnpm install
pnpm dev
pnpm build
pnpm test
```

## Notes
- Browser automation runs against local Chromium via Playwright.
- JSON persistence is done through Electron main process IPC.
- Mobile runtime is intentionally stubbed but architecture is adapter-ready.
