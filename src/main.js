import { app, ipcMain, dialog } from 'electron';
import started from 'electron-squirrel-startup';
import { initTray } from './OS/tray.js';
import { createMainWindow } from './OS/window.js';
import { showNotification } from './OS/notifications.js'; // <-- Импорт уведомлений
import { main as startBackend } from './backEnd/index.js';
import { firstRunCheck } from './common/firstRunCheck.js';
import { getUserSettings, saveUserSettings } from './common/userSettings.js';

// 1. Отдать настройки в окно при его открытии
ipcMain.handle('get-settings', () => {
    return getUserSettings();
});

// 2. Сохранить настройки, пришедшие из окна
ipcMain.handle('save-settings', (_event, updatedSettings) => {
    return saveUserSettings(updatedSettings);
});

// 3. Открыть системный проводник для выбора папки ("path to folder")
ipcMain.handle('select-folder', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openDirectory'],
    });
    return result.canceled ? null : result.filePaths[0];
});

// 4. Перезапуск программы (кнопка "restart" в Actions)
ipcMain.on('restart-app', () => {
    app.relaunch();
    app.exit(0);
});

if (started) {
    app.quit();
}

// Обязательно для корректного отображения уведомлений в Windows
app.setAppUserModelId('EVEboost');

app.whenReady().then(() => {
    const isFirstRun = firstRunCheck();

    if (isFirstRun) {
        createMainWindow(true);
    }

    startBackend();
    initTray();

    // 1. Уведомление при старте программы
    showNotification('EVEboost', 'EVEboost запущен');
});

ipcMain.on('quit-app', () => {
    app.quit();
});

// 3. Уведомление перед полным завершением работы программы
app.on('before-quit', () => {
    showNotification('EVEboost', 'EVEboost завершен');
});

app.on('window-all-closed', (e) => {
    e.preventDefault();
});

