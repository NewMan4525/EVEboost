// ./src/electron/ipc.js
import { registerPromptIpcHandlers } from '@/electron/modules/ipcPromptHandlers.js';
import { registerSettingsIpcHandlers } from '@/electron/modules/ipcSettingsHandlers.js';

/** @type {((settings: Record<string, unknown>) => void | Promise<void>) | null} */
let settingsAppliedHandler = null;

/** @type {((characters: Array<{ charName: string, charId: number }>) => Promise<unknown>) | null} */
let ssoAuthStartHandler = null;

/**
 * Регистрирует обработчик повторного применения настроек после сохранения из UI.
 *
 * @param {(settings: Record<string, unknown>) => void | Promise<void>} handler - Функция применения.
 */
export function setOnSettingsApplied(handler) {
  settingsAppliedHandler = handler;
}

/**
 * Регистрирует обработчик запуска OAuth2-авторизации из UI.
 *
 * @param {(characters: Array<{ charName: string, charId: number }>) => Promise<unknown>} handler - Функция запуска.
 */
export function setOnSsoAuthStart(handler) {
  ssoAuthStartHandler = handler;
}

/**
 * Регистрирует IPC-обработчики главного процесса.
 */
export function registerIpcHandlers() {
  registerSettingsIpcHandlers({
    getSettingsAppliedHandler: () => settingsAppliedHandler,
  });
  registerPromptIpcHandlers({
    getSsoAuthStartHandler: () => ssoAuthStartHandler,
  });
}
