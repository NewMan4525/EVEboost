// ./src/OS/window.js
import { BrowserWindow, ipcMain } from 'electron';
import path from 'node:path';
import appIconPath from '../assets/icon.ico';
import { showNotification } from './notifications.js';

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

    let isForceClose = false;
    let forceCloseTimer = null;

    const finalizeClose = () => {
        isForceClose = true;
        if (forceCloseTimer) {
            clearTimeout(forceCloseTimer);
            forceCloseTimer = null;
        }
        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.close();
        }
    };

    mainWindow.on('close', (event) => {
        if (isForceClose) return;

        event.preventDefault();
        mainWindow.webContents.send('window:closing');

        ipcMain.once('window:confirm-close', finalizeClose);

        // Страховка: если renderer завис, принудительно закрываем через 1.5 сек
        forceCloseTimer = setTimeout(() => {
            ipcMain.removeListener('window:confirm-close', finalizeClose);
            finalizeClose();
        }, 1500);
    });

    mainWindow.on('closed', () => {
        ipcMain.removeListener('window:confirm-close', finalizeClose);
        if (forceCloseTimer) clearTimeout(forceCloseTimer);
        mainWindow = null;
        showNotification('EVEboost', 'EVEboost работает в фоновом режиме');
    });

    return mainWindow;
};
