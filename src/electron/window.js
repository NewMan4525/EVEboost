// ./src/electron/window.js
import { createMainWindow } from '@/electron/modules/windowFactory.js';

/** @type {import('electron').BrowserWindow | null} */
let mainWindow = null;

/** @type {((settings: Record<string, any> | null) => void) | null} */
let pendingSettingsResolver = null;

/** @type {{ mode: 'download' | 'retry', message: string } | null} */
let activeSdePrompt = null;

/** @type {((decision: 'accept' | 'deny') => void) | null} */
let pendingSdeResolver = null;

/**
 * Завершает ожидание настройки при первом запуске и закрывает окно.
 *
 * @param {Record<string, any> | null} savedSettings - Сохранённые настройки или null.
 * @returns {boolean} true, если это было окно первого запуска.
 */
export function resolvePendingSettings(savedSettings) {
  if (!pendingSettingsResolver) return false;
  const resolve = pendingSettingsResolver;
  pendingSettingsResolver = null;
  resolve(savedSettings);
  if (mainWindow && !mainWindow.isDestroyed()) mainWindow.close();
  return true;
}

/**
 * Завершает ожидание выбора пользователя по SDE.
 *
 * @param {'accept' | 'deny'} decision - Выбор пользователя.
 * @param {boolean} [shouldClose=false] - Закрывать ли окно сразу.
 */
export function resolvePendingSdePrompt(decision, shouldClose = false) {
  activeSdePrompt = null;
  if (pendingSdeResolver) {
    const resolve = pendingSdeResolver;
    pendingSdeResolver = null;
    resolve(decision);
  }
  if (shouldClose && mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.close();
  }
}

/**
 * Возвращает текущий активный запрос SDE для формы.
 *
 * @returns {{ mode: 'download' | 'retry', message: string } | null} Данные запроса или null.
 */
export function getActiveSdePrompt() {
  return activeSdePrompt;
}

/**
 * Отправляет статус прогресса SDE в открытое окно.
 *
 * @param {string} channel - Имя IPC-канала.
 * @param {unknown} payload - Передаваемые данные.
 */
export function sendToMainWindow(channel, payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send(channel, payload);
  }
}

/**
 * Открывает окно настроек и статусов или фокусирует уже существующее.
 */
export function openMainWindow() {
  try {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      return;
    }

    mainWindow = createMainWindow();
    mainWindow.once('ready-to-show', () => mainWindow?.show());
    mainWindow.on('closed', () => {
      mainWindow = null;
      resolvePendingSettings(null);
      resolvePendingSdePrompt('deny', false);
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
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.close();
      return;
    }
    openMainWindow();
  } catch (error) {
    console.error('[Window] Ошибка при переключении окна:', error);
  }
}

/**
 * Открывает окно настроек при первом запуске и ожидает его сохранения или закрытия.
 *
 * @returns {Promise<Record<string, any> | null>} Сохранённые настройки или null.
 */
export function openSettingsAndWait() {
  return new Promise((resolve) => {
    pendingSettingsResolver = resolve;
    openMainWindow();
  });
}

/**
 * Открывает окно в режиме подтверждения/повтора SDE и ждёт выбора пользователя.
 *
 * @param {{ mode: 'download' | 'retry', message: string }} prompt - Параметры запроса.
 * @returns {Promise<'accept' | 'deny'>} Выбор пользователя (закрытие -> 'deny').
 */
export function openSdePromptAndWait(prompt) {
  return new Promise((resolve) => {
    activeSdePrompt = prompt;
    pendingSdeResolver = resolve;
    openMainWindow();
  });
}
