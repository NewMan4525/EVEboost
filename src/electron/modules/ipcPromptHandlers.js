// ./src/electron/modules/ipcPromptHandlers.js
import { ipcMain, app } from 'electron';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';
import { PROMPT_DECISIONS } from '@/common/constants/windowConstants.js';
import { getIsAdmin } from '@/common/modules/appState.js';
import { discoverAndCompareCharacters } from '@/backEnd/modules/ssoDiscovery.js';
import {
  getActiveSdePrompt,
  getActiveSsoPrompt,
  resolvePendingSdePrompt,
  resolvePendingSsoPrompt,
} from '@/electron/window.js';

/**
 * Нормализует решение пользователя из UI в валидное значение PROMPT_DECISIONS.
 *
 * @param {unknown} decision - Сырое решение из IPC.
 * @returns {'accept' | 'deny'} Нормализованное решение.
 */
function normalizeDecision(decision) {
  return decision === PROMPT_DECISIONS.ACCEPT
    ? PROMPT_DECISIONS.ACCEPT
    : PROMPT_DECISIONS.DENY;
}

/**
 * Регистрирует системные IPC-обработчики, а также запросы SDE и EVE SSO.
 *
 * @param {{ getSsoAuthStartHandler: () => (((characters: Array<{ charName: string, charId: number }>) => Promise<unknown>) | null) }} deps - Зависимости оркестратора.
 */
export function registerPromptIpcHandlers({ getSsoAuthStartHandler }) {
  ipcMain.handle(IPC_CHANNELS.APP_QUIT, () => app.quit());

  ipcMain.handle(IPC_CHANNELS.APP_GET_ADMIN_STATUS, () => {
    try {
      return { ok: true, data: { isAdmin: getIsAdmin() } };
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Ошибка получения статуса администратора',
      };
    }
  });

  ipcMain.handle(
    IPC_CHANNELS.SSO_SCAN_CHARACTERS,
    async (_event, customPath) => {
      return await discoverAndCompareCharacters(customPath);
    },
  );

  ipcMain.handle(IPC_CHANNELS.SSO_START_AUTH, async (_event, characters) => {
    const startHandler = getSsoAuthStartHandler();
    if (!startHandler) {
      return {
        ok: false,
        error: 'Модуль авторизации SSO ещё не инициализирован',
      };
    }
    return await startHandler(Array.isArray(characters) ? characters : []);
  });

  ipcMain.handle(IPC_CHANNELS.SDE_GET_PROMPT, () => {
    return { ok: true, data: getActiveSdePrompt() };
  });

  ipcMain.handle(IPC_CHANNELS.SDE_SUBMIT_DECISION, (_event, decision) => {
    const normalized = normalizeDecision(decision);
    resolvePendingSdePrompt(normalized, normalized === PROMPT_DECISIONS.DENY);
    return { ok: true, data: normalized };
  });

  ipcMain.handle(IPC_CHANNELS.SSO_GET_PROMPT, () => {
    return { ok: true, data: getActiveSsoPrompt() };
  });

  ipcMain.handle(IPC_CHANNELS.SSO_SUBMIT_DECISION, (_event, decision) => {
    const normalized = normalizeDecision(decision);
    resolvePendingSsoPrompt(normalized);
    return { ok: true, data: normalized };
  });
}
