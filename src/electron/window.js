// ./src/electron/window.js
import { createMainWindow } from '@/electron/modules/windowFactory.js';
import {
  clearAllPendingPrompts,
  getActiveSdePrompt,
  getActiveSsoPrompt,
  registerSdePrompt,
  registerSettingsPrompt,
  registerSsoPrompt,
  resolvePendingSde,
  resolvePendingSso,
  resolveSettingsState,
} from '@/electron/modules/windowPrompts.js';

/** @type {import('electron').BrowserWindow | null} */
let mainWindow = null;

/**
 * Проверяет, существует ли активное (не уничтоженное) главное окно.
 *
 * @returns {boolean} True, если окно доступно.
 */
function hasActiveWindow() {
  return Boolean(mainWindow && !mainWindow.isDestroyed());
}

/**
 * Закрывает главное окно настроек, если оно открыто.
 */
export function closeMainWindow() {
  if (hasActiveWindow()) {
    mainWindow.close();
  }
}

/**
 * Отправляет статус прогресса в открытое окно.
 *
 * @param {string} channel - Имя IPC-канала.
 * @param {unknown} payload - Передаваемые данные.
 */
export function sendToMainWindow(channel, payload) {
  if (hasActiveWindow()) {
    mainWindow.webContents.send(channel, payload);
  }
}

/**
 * Открывает окно настроек и статусов или фокусирует уже существующее.
 */
export function openMainWindow() {
  try {
    if (hasActiveWindow()) {
      if (mainWindow.isMinimized()) {
        mainWindow.restore();
      }
      mainWindow.focus();
      return;
    }

    mainWindow = createMainWindow();
    mainWindow.once('ready-to-show', () => mainWindow?.show());
    mainWindow.on('closed', () => {
      mainWindow = null;
      clearAllPendingPrompts();
    });
  } catch (error) {
    console.error('[Window] Ошибка при открытии окна:', error);
  }
}

/**
 * Переключает видимость окна (при закрытии через трей срабатывает closed -> deny).
 */
export function toggleMainWindow() {
  try {
    if (hasActiveWindow()) {
      closeMainWindow();
      return;
    }
    openMainWindow();
  } catch (error) {
    console.error('[Window] Ошибка при переключении окна:', error);
  }
}

/**
 * Завершает ожидание настройки при первом запуске и закрывает окно.
 *
 * @param {Record<string, unknown> | null} savedSettings - Сохранённые настройки или null.
 * @returns {boolean} True, если это было окно первого запуска.
 */
export function resolvePendingSettings(savedSettings) {
  const resolved = resolveSettingsState(savedSettings);
  if (resolved) {
    closeMainWindow();
  }
  return resolved;
}

/**
 * Завершает ожидание выбора пользователя по SDE.
 *
 * @param {'accept' | 'deny'} decision - Выбор пользователя.
 * @param {boolean} [shouldClose=false] - Закрывать ли окно сразу.
 */
export function resolvePendingSdePrompt(decision, shouldClose = false) {
  resolvePendingSde(decision);
  if (shouldClose) {
    closeMainWindow();
  }
}

/**
 * Завершает ожидание выбора пользователя по авторизации EVE SSO.
 *
 * @param {'accept' | 'deny'} decision - Выбор пользователя.
 * @param {boolean} [shouldClose=false] - Закрывать ли окно сразу.
 */
export function resolvePendingSsoPrompt(decision, shouldClose = false) {
  resolvePendingSso(decision);
  if (shouldClose) {
    closeMainWindow();
  }
}

/**
 * Открывает окно настроек при первом запуске и ожидает его сохранения или закрытия.
 *
 * @returns {Promise<Record<string, unknown> | null>} Сохранённые настройки или null.
 */
export function openSettingsAndWait() {
  const promise = registerSettingsPrompt();
  openMainWindow();
  return promise;
}

/**
 * Открывает окно в режиме подтверждения/повтора SDE и ждёт выбора пользователя.
 *
 * @param {{ mode: 'download' | 'retry', message: string }} prompt - Параметры запроса.
 * @returns {Promise<'accept' | 'deny'>} Выбор пользователя (закрытие -> 'deny').
 */
export function openSdePromptAndWait(prompt) {
  const promise = registerSdePrompt(prompt);
  openMainWindow();
  return promise;
}

/**
 * Открывает окно в режиме подтверждения авторизации EVE SSO и ждёт выбора пользователя.
 *
 * @param {{ characters: Array<{ charName: string, charId: number }> }} prompt - Найденные персонажи.
 * @returns {Promise<'accept' | 'deny'>} Выбор пользователя (закрытие -> 'deny').
 */
export function openSsoPromptAndWait(prompt) {
  const promise = registerSsoPrompt(prompt);
  openMainWindow();
  return promise;
}

export { getActiveSdePrompt, getActiveSsoPrompt };
