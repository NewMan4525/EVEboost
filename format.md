# Task: Refactor the attached file (`theCodeFile.js`) strictly per `AI.md`.

## Decomposition Rules:

1. **Single Responsibility (`modules/`):** Extract any function/block with a distinct sub-task into `modules/<subTaskName>.js`.
2. **Orchestrator & Helper Groups:** Keep ONLY pure orchestration in `theCodeFile.js` (lifecycle, wiring, call sequence — zero low-level logic, logs, or heavy conditionals). Group related internal helpers into `modules/theCodeFileFunctions.js` (split further if > 100 LOC).
3. **Shared Pure Utils (`src/common/helpers.js`):** Extract generic reusable micro-functions (`throttle`, `debounce`, validators, `animate`, timers, parsers) to `src/common/helpers.js` after auditing existing helpers (DRY).
4. **Constants (`src/common/constants/`):** Move all defaults, timeouts, strings, and configs to `src/common/constants/` wrapped in `Object.freeze()`.

## Order & Constraints:

- Decompose strictly **TOP-DOWN**: `orchestrator` -> `submodules` -> `helpers` -> `constants`.
- Protect senior orchestrators: never break their high-level coordination role.

## Output Format (Zero Fluff):

- Write all **JSDoc and comments in Russian**. Enforce Result Pattern and `@/...` aliases.
- **Step 1:** Output ONLY a brief plan (`file path` -> 1-line responsibility) and wait for my `"ok"`.
- **Step 2:** After approval, output **strictly ONE file per message** (top-down order). No intros, explanations, or summaries.
