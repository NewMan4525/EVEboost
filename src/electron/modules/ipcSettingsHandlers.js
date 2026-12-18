// ./src/electron/modules/ipcSettingsHandlers.js
import { ipcMain, dialog } from 'electron';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';
import { FILE_DIALOG_CONFIG } from '@/common/constants/dialogConstants.js';
import {
  loadCurrentSettings,
  saveUserSettings,
} from '@/backEnd/userSettings.js';
import { resolvePendingSettings } from '@/electron/window.js';

/**
 * Открывает системный диалог выбора файла/папки и возвращает выбранный путь.
 *
 * @param {import('electron').OpenDialogOptions} options - Параметры диалога.
 * @returns {Promise<{ ok: true, data: string | null } | { ok: false, error: string }>} Выбранный путь или null.
 */
async function openPathDialog(options) {
  try {
    const result = await dialog.showOpenDialog(options);
    return {
      ok: true,
      data: result.canceled ? null : (result.filePaths[0] ?? null),
    };
  } catch (error) {
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Ошибка открытия диалога',
    };
  }
}

/**
 * Регистрирует IPC-обработчики настроек и выбора путей EVE Online.
 *
 * @param {{ getSettingsAppliedHandler: () => (((settings: Record<string, unknown>) => void | Promise<void>) | null) }} deps - Зависимости оркестратора.
 */
export function registerSettingsIpcHandlers({ getSettingsAppliedHandler }) {
  ipcMain.handle(IPC_CHANNELS.SETTINGS_GET, async () => {
    return await loadCurrentSettings();
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SAVE, async (_event, rawSettings) => {
    const result = await saveUserSettings(rawSettings);
    if (result.ok) {
      const isFirstRunWindow = resolvePendingSettings(result.data);
      const onApplied = getSettingsAppliedHandler();
      if (!isFirstRunWindow && onApplied) {
        await onApplied(result.data);
      }
    }
    return result;
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SELECT_EVE_PATH, async () => {
    return await openPathDialog(FILE_DIALOG_CONFIG.SELECT_EVE_PATH);
  });

  ipcMain.handle(IPC_CHANNELS.SETTINGS_SELECT_EVE_SETTINGS_PATH, async () => {
    return await openPathDialog(FILE_DIALOG_CONFIG.SELECT_EVE_SETTINGS_PATH);
  });
}
