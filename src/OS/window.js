// ./src/OS/window.js
import { BrowserWindow } from 'electron';
import path from 'node:path';
import appIconPath from '@/assets/icon.ico';
import { attachWindowCloseGuard } from './modules/attachWindowCloseGuard.js';

let mainWindow = null;

/**
 * Создает или фокусирует главное окно приложения.
 *
 * @param {boolean} [openSettings=false] - Открыть ли сразу вкладку настроек.
 * @returns {BrowserWindow}
 */
export const createMainWindow = (openSettings = false) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();

        if (openSettings) {
            mainWindow.webContents.send('ui:open-settings');
        }
        return mainWindow;
    }

    mainWindow = new BrowserWindow({
        height: 600,
        width: 800,
        icon: path.resolve(__dirname, appIconPath),
        webPreferences: {
            preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
            sandbox: false,
        },
    });

    mainWindow.setMenu(null);
    mainWindow.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);

    mainWindow.webContents.once('did-finish-load', () => {
        if (openSettings) {
            mainWindow.webContents.send('ui:open-settings');
        }
    });

    attachWindowCloseGuard(mainWindow, () => {
        mainWindow = null;
    });

    return mainWindow;
};
