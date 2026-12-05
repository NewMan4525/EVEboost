// ./src/main.js
import { app, ipcMain, dialog } from 'electron';
import started from 'electron-squirrel-startup';
import { ensureSingleInstance } from './OS/singleInstance.js';
import { initTray } from './OS/tray.js';
import { createMainWindow } from './OS/window.js';
import { showNotification } from './OS/notifications.js';
import { main as startBackend } from './backEnd/index.js';
import { firstRunCheck } from './common/firstRunCheck.js';
import { getUserSettings, setSettings } from './common/userSettings.js';

/**
 * Регистрирует IPC-обработчики главного процесса.
 */
function registerIpcHandlers() {
    ipcMain.handle('settings:get', async () => {
        try {
            return await getUserSettings();
        } catch (error) {
            console.error('[main] Ошибка получения настроек:', error);
            return null;
        }
    });

    ipcMain.handle('settings:save', async (_event, updatedSettings) => {
        try {
            if (!updatedSettings || typeof updatedSettings !== 'object') {
                return false;
            }
            return await setSettings(updatedSettings);
        } catch (error) {
            console.error('[main] Ошибка сохранения настроек:', error);
            return false;
        }
    });

    ipcMain.handle('dialog:select-folder', async () => {
        try {
            const result = await dialog.showOpenDialog({
                properties: ['openDirectory'],
            });
            return result.canceled ? null : result.filePaths[0];
        } catch (error) {
            console.error('[main] Ошибка выбора директории:', error);
            return null;
        }
    });

    ipcMain.on('app:restart', () => {
        app.relaunch();
        app.exit(0);
    });

    ipcMain.on('app:quit', () => {
        app.quit();
    });
}

/**
 * Инициализирует приложение после готовности Electron.
 */
async function onAppReady() {
    try {
        const isFirstRun = await firstRunCheck();

        if (isFirstRun) {
            createMainWindow(true);
        }

        await startBackend();
        initTray();

        showNotification('EVEboost', 'EVEboost запущен');
    } catch (error) {
        console.error('[main] Критическая ошибка при запуске:', error);
    }
}

if (started) {
    app.quit();
} else {
    const isPrimaryInstance = ensureSingleInstance(() => {
        createMainWindow(true);
    });

    if (isPrimaryInstance) {
        app.setAppUserModelId('EVEboost');
        registerIpcHandlers();

        app.whenReady()
            .then(onAppReady)
            .catch((error) => {
                console.error('[main] Ошибка инициализации Electron:', error);
            });

        app.on('before-quit', () => {
            showNotification('EVEboost', 'EVEboost завершен');
        });

        app.on('window-all-closed', (e) => {
            e.preventDefault();
        });
    }
}

