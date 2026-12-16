// ./src/electron/ipc.js
import { ipcMain, app, dialog } from 'electron';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';
import { getIsAdmin } from '@/common/modules/appState.js';
import {
  loadCurrentSettings,
  saveUserSettings,
} from '@/backEnd/modules/userSettings.js';
import {
  getActiveSdePrompt,
  resolvePendingSdePrompt,
  resolvePendingSettings,
} from '@/electron/window.js';

/** @type {((settings: Record<string, any>) => void | Promise<void>) | null} */
let settingsAppliedHandler = null;

/**
 * Регистрирует обработчик повторного применения настроек после сохранения из UI.
 *
 * @param {(settings: Record<string, any>) => void | Promise<void>} handler - Функция применения.
 */
export function setOnSettingsApplied(handler) {
  settingsAppliedHandler = handler;
}

/**
 * Регистрирует IPC-обработчики главного процесса.
 */
export function registerIpcHandlers() {
  ipcMain.handle(IPC_CHANNELS.APP_QUIT, () => app.quit());

  ipcMain.handle(IPC_CHANNELS.APP_GET_ADMIN_STATUS, () => {
    try {
      return { ok: true, data: { isAdmin: getIsAdmin() } };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, async () => {
    return await loadCurrentSettings();
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, async (_event, rawSettings) => {
    const result = await saveUserSettings(rawSettings);
    if (result.ok) {
      const isFirstRunWindow = resolvePendingSettings(result.data);
      if (!isFirstRunWindow && settingsAppliedHandler) {
        await settingsAppliedHandler(result.data);
      }
    }
    return result;
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SELECT_EVE_PATH, async () => {
    try {
      const result = await dialog.showOpenDialog({
        title: 'Выберите папку или лаунчер EVE Online',
        properties: ['openFile', 'openDirectory'],
        filters: [{ name: 'Исполняемые файлы', extensions: ['exe'] }],
      });
      return {
        ok: true,
        data: result.canceled ? null : (result.filePaths[0] ?? null),
      };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  });

  ipcMain.handle(IPC_CHANNELS.SDE_GET_PROMPT, () => {
    return { ok: true, data: getActiveSdePrompt() };
  });

  ipcMain.handle(IPC_CHANNELS.SDE_SUBMIT_DECISION, (_event, decision) => {
    const normalized = decision === 'accept' ? 'accept' : 'deny';
    resolvePendingSdePrompt(normalized, normalized === 'deny');
    return { ok: true, data: normalized };
  });
}
