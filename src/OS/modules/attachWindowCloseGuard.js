// ./src/OS/modules/attachWindowCloseGuard.js
import { app, ipcMain } from 'electron';
import { APP_NAME } from '@/common/constants/appConst.js';
import { showNotification } from '../notifications.js';

let isAppQuitting = false;
app.once('before-quit', () => {
    isAppQuitting = true;
});

/**
 * Подключает безопасное закрытие окна с уведомлением renderer-процесса
 * и резервным таймером принудительного закрытия.
 *
 * @param {Electron.BrowserWindow} win Экземпляр главного окна.
 * @param {() => void} onClosed Колбэк для обнуления ссылки на окно после закрытия.
 */
export function attachWindowCloseGuard(win, onClosed) {
    let isForceClose = false;
    let forceCloseTimer = null;

    const finalizeClose = () => {
        isForceClose = true;
        if (forceCloseTimer) {
            clearTimeout(forceCloseTimer);
            forceCloseTimer = null;
        }
        if (!win.isDestroyed()) {
            win.close();
        }
    };

    win.on('close', (event) => {
        if (isForceClose || isAppQuitting) return;

        event.preventDefault();
        win.webContents.send('window:closing');

        ipcMain.once('window:confirm-close', finalizeClose);

        forceCloseTimer = setTimeout(() => {
            ipcMain.removeListener('window:confirm-close', finalizeClose);
            finalizeClose();
        }, 1500);
    });

    win.on('closed', () => {
        ipcMain.removeListener('window:confirm-close', finalizeClose);
        if (forceCloseTimer) clearTimeout(forceCloseTimer);
        onClosed();

        if (!isAppQuitting) {
            showNotification(APP_NAME, `${APP_NAME} работает в фоновом режиме`);
        }
    });
}
