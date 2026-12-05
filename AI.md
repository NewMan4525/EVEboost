# Project Context & Development Rules (AI.md)

## Overview

- **Language**: Always respond, explain, and write code comments/JSDoc in Russian.

* **Name**: `eveboost` — Electron (v45.6.1) desktop app for EVE Online static data (SDE) & system utilities.
* **Stack**: Pure JavaScript (ES Modules, `"type": "module"`), HTML/CSS, Electron Forge, Webpack (`.mjs` configs).
* **Dependencies**: `yauzl`, `electron-squirrel-startup`. Avoid adding heavy third-party libraries; prefer native `node:*` APIs and Electron built-ins.
* **Tooling**: `oxlint` (`.oxlintrc.json`), `oxfmt` (`.oxfmtrc.json`).
* **Project Structure**: Dynamic. Check `logs/project-structure.txt` (generated via `npm run tree`) for the current file tree instead of assuming fixed file paths.

## Core Priorities (Strict Order)

1. **Stability & Reliability**:
    - Handle all I/O, network, stream, and archive (`yauzl`) errors gracefully; prevent unhandled rejections.
    - Validate all inputs and file paths (guard against path traversal / Zip Slip).
    - **Return Contract**: Return `boolean` (`true`/`false`) for actions and checks; return the actual value or `null` on failure for getters.
2. **Maintainability**:
    - Follow the domain-based architecture in `src/` and adapt cleanly as new modules are added.
    - Decompose functions >30–40 lines into private local helpers within the same file. Split modules >150–200 lines by SRP.
3. **Reusability**:
    - Place **only** globally reusable micro-utilities (e.g., binary search, `throttle`/`debounce`, animations, formatters) in `helpers*.js`. Keep module-specific subfunctions private inside their own files.
    - Centralize shared constants in `src/common/constants.js`.
4. **Single Responsibility Principle (SRP)**:
    - One file = one clear task (e.g., `*Checker.js`, `*Creator.js`, `*Finder.js`, `*Watcher.js`).

## Architectural Boundaries

Organize new and existing code strictly by layer responsibility:

- `src/main.js` — Electron main entry point, app lifecycle & IPC handlers.
- `src/preload.js` — Secure `contextBridge` API (ES module).
- `src/renderer.js` & `src/frontEnd/` — UI/DOM logic & IPC calls; shared UI micro-utilities in `helpersFrontEnd.js`.
- `src/backEnd/` — Core business logic (grouped into domain subfolders like `apiProcesses/`, `fileProcesses/`, etc.); shared backend micro-utilities in `helpersBackEnd.js`.
- `src/OS/` — OS-level integration (windows, tray, notifications, system paths, single-instance lock).
- `src/common/` — Shared state, constants, user settings, validation checks, and universal micro-utilities (`helpers.js`).
- `scripts/` — Standalone dev scripts. **Rule**: Keep every script 100% self-contained (only `node:*` imports, no cross-imports) for portability across projects.

## Conventions & Workflow

- **Naming**: `camelCase` with role suffixes (`*Checker.js`, `*Creator.js`, `*Finder.js`, `*Watcher.js`). IPC channels use `domain:action` (e.g., `settings:get`, `ui:open-settings`, `window:closing`).
- **File Header**: Always include the relative path comment on line 1 (e.g., `// ./src/main.js`, enforced by `npm run name`).
- **Docs & Logs**: Write JSDoc (`@param`, `@returns`) for all exported functions. Prefix logs with `[moduleName]` (e.g., `console.error('[downloader]', err.message)`).
- **Security**: Never enable `nodeIntegration: true`; isolate Renderer via `preload.js`.
- **Code Style**: Output must pass `npm run lint` (`oxlint` & `oxfmt`).
