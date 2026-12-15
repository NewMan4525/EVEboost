// ./src/electron/window.js
import { createMainWindow } from '@/electron/modules/windowFactory.js';

/** @type {import('electron').BrowserWindow | null} */
let mainWindow = null;

/** @type {((settings: Record<string, any> | null) => void) | null} */
let pendingSettingsResolver = null;

/**
 * Завершает ожидание настройки при первом запуске и закрывает окно.
 *
 * @param {Record<string, any> | null} savedSettings - Сохранённые настройки или null при отмене.
 */
export function resolvePendingSettings(savedSettings) {
    if (!pendingSettingsResolver) {
        return;
    }

    const resolve = pendingSettingsResolver;
    pendingSettingsResolver = null;
    resolve(savedSettings);

    if (mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.close();
    }
}

/**
 * Открывает окно настроек и статусов или фокусирует уже существующее.
 * При закрытии окно полностью уничтожается из памяти.
 */
export function openMainWindow() {
    try {
        if (mainWindow && !mainWindow.isDestroyed()) {
            if (mainWindow.isMinimized()) mainWindow.restore();
            mainWindow.focus();
            return;
        }

        mainWindow = createMainWindow();

        mainWindow.once('ready-to-show', () => {
            mainWindow?.show();
        });

        mainWindow.on('closed', () => {
            mainWindow = null;
            if (pendingSettingsResolver) {
                const resolve = pendingSettingsResolver;
                pendingSettingsResolver = null;
                resolve(null);
            }
        });
    } catch (error) {
        console.error('[Window] Ошибка при открытии окна:', error);
    }
}

/**
 * Переключает видимость окна: открывает, если закрыто, или закрывает (уничтожает), если открыто.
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
 * @returns {Promise<Record<string, any> | null>} Сохранённые настройки или null, если окно закрыто крестиком.
 */
export function openSettingsAndWait() {
    return new Promise((resolve) => {
        pendingSettingsResolver = resolve;
        openMainWindow();
    });
}

