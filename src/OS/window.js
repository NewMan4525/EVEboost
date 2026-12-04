import { BrowserWindow } from 'electron';
import path from 'path';
import appIconPath from '../assets/icon.ico';
import { showNotification } from './notifications.js'; // <-- Импортируем уведомления

let mainWindow = null;

export const createMainWindow = (openSettings = false) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
        if (mainWindow.isMinimized()) mainWindow.restore();
        mainWindow.focus();

        if (openSettings) {
            mainWindow.webContents.send('open-settings');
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
            mainWindow.webContents.send('open-settings');
        }
    });

    mainWindow.on('closed', () => {
        mainWindow = null;
        // 2. Уведомление при закрытии окна в трей
        showNotification('EVEboost', 'EVEboost работает в фоновом режиме');
    });

    return mainWindow;
};
