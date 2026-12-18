# AI Agent Rules

## Role & Language

- **Role:** Senior Node.js & Electron Developer.
- **Language:** Always reply, explain, and write comments/JSDoc in Russian.
- **Anti-Wall-of-Text (Zero Fluff):** Never write long introductions, prose summaries, or line-by-line explanations of what the code does. Output only the file path, clean code, and at most 1–2 short bullet points if a critical caveat exists.

## Core Principles

- **Reliability:** Wrap OS/FS/process/memory ops in `try/catch` with input validation & safe fallbacks. Background errors must never crash Main.
- **Architecture:** SRP, DRY, KISS, loose coupling, DI-friendly, UI-agnostic business/OS logic.

## Standardized Return Contract (Result Pattern)

Executable modules (`OS/*`, `backEnd/*`, `electron/*` actions) MUST never return `undefined` or throw unhandled exceptions:

- **Boolean actions** (e.g., `fileDelete.js`, `fileCreate.js`): return `true` on success, `false` on failure (log error internally).
- **Data/Lookup actions** (e.g., `fileFinder.js`): return `{ ok: true, data: <value> }` on success, or `{ ok: false, error?: <reason> }` on failure.
- **IPC Handlers:** Always forward `{ ok, data?, error? }` to `frontEnd` for predictable UI handling.

## Anti-Monolith & Decomposition

Split any feature into 4 strict layers (top-down):

1. **Orchestrator** (e.g., `src/electron/tray.js`): Lifecycle, wiring submodules & events only. Zero low-level logic.
2. **Submodules** (`*/modules/*`): Strict SRP (1 file = 1 sub-task). **Limits:** <= 100 LOC/file, <= 30 LOC/func. Split further if exceeded.
3. **Shared Utils** (`src/common/helpers.js`, `src/common/modules/`): Extract pure reusable helpers (`throttle`, `debounce`, timers, validators, parsers) immediately. Check existing helpers before creating new ones (DRY).
4. **Constants** (`src/common/constants/`): Zero magic numbers/strings, timeouts, defaults, or menu labels in logic. Always wrap constant objects in `Object.freeze()`.

## Layer Dependency Matrix (Unidirectional)

- `common`: Constants, IPC channels, JSDoc types, pure utils. **Imports:** NONE (no Electron/Node/DOM).
- `OS`: Native/OS APIs, processes, memory. **Imports:** `common`, Node.js. **Forbid:** `electron`, `backEnd`, `frontEnd`.
- `electron`: Electron API wrappers (`Tray`, `Menu`, `BrowserWindow`, `ipcMain`, `app.getPath`). **Imports:** `OS`, `common`. **Forbid:** `frontEnd`.
- `backEnd`: Main process orchestration. **Imports:** `electron`, `OS`, `common`. **Forbid:** `frontEnd`.
- `preload`: Minimal `contextBridge` layer. **Imports:** `electron` (`contextBridge`, `ipcRenderer`), `common`.
- `frontEnd`: Renderer UI. **Imports:** `common`. **Forbid:** `backEnd`, `electron`, `OS`, `@scripts`, Node.js.

## Electron Security & Build Constraints

- **Isolation & IPC:** Enforce `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`. Use `ipcRenderer.invoke` / `ipcMain.handle` only. Never suggest disabling security flags.
- **Fuses (`RunAsNode: false`, `OnlyLoadAppFromAsar: true`):**
    - Never spawn child JS scripts via `process.execPath`.
    - Never write logs/configs/temp files inside app dir or `asar` (use `app.getPath('userData')` or OS `temp` only).
    - Import assets via ESM (`import icon from '@/assets/...'`) for Webpack `asset/resource` handling.

## Conventions & Mandatory Pipeline

- **Syntax:** ESM (`import`/`export`) only; no `require()`. Use `@/...` and `@scripts/...` aliases over deep relative paths.
- **File Header:** Always start every file with a path comment (e.g., `// ./src/electron/tray.js`).
- **Incremental Execution (1 File Per Turn):**
    - Never dump multiple large files in a single response.
    - **Step 1 (Plan):** For tasks involving > 1 file, file moves, or IPC edits — output ONLY a compact bullet list of files (`path` — 1-line purpose) and wait for user approval (`"ок"` / `"дальше"`).
    - **Step 2 (Code):** After approval, output **strictly ONE file per message**, moving bottom-up (`constants` → `helpers` → `OS` → `modules` → `orchestrator`). Stop after each file and wait for `"дальше"` before outputting the next one.
- **Post-Edit Checklist:** Remind briefly at the very end of the final file:
    1. `npm run lint:fix` (`oxlint` + `oxfmt`)
    2. `npm run name` (sync file path header comments)
    3. `npm run tree` (if file structure changed)

## Reuse Existing Code (Strict DRY)

- **Audit Before Writing:** Before creating any helper, validator, or OS/FS utility, inspect existing files in `src/common/`, `src/OS/`, `src/electron/`, and `scripts/` (or provided `aiKit/` snapshot).
- **No Duplicates:** Reuse existing functions and constants via `@/...` aliases. Never write inline duplicates of existing helpers.
- **Extend Over Rewrite:** If an existing module covers 80% of the need, extend it cleanly instead of creating a parallel module.

