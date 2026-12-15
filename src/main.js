// ./src/main.js
import { app } from 'electron';
import started from 'electron-squirrel-startup';
import { resolveAdminStartup } from '@/backEnd/adminState.js';
import { getIsAdmin } from '@/common/modules/appState.js';
import { acquireSingleInstanceLock } from '@/electron/singleInstance.js';
import { registerIpcHandlers } from '@/electron/ipc.js';
import { initTray, destroyTray } from '@/electron/tray.js';
import { openMainWindow } from '@/electron/window.js';
import { showSystemNotification } from '@/electron/notification.js';
import { LIMITED_MODE_NOTICE } from '@/common/constants/adminConstants.js';
import { runPrepareScenario } from '@/prepare.js';
import { cleanupWorkspaceState } from '@/backEnd/modules/workspaceState.js';

let isQuittingCleanupDone = false;

/**
 * Инициализирует и запускает приложение после проверки прав и блокировки дублей.
 */
async function bootstrap() {
    // Завершаем процесс при установке/удалении через Squirrel (Windows)
    if (started) {
        app.quit();
        return;
    }

    // 1. Ранняя проверка прав администратора (до SingleInstanceLock и инициализации Chromium)
    const adminStartup = await resolveAdminStartup();
    if (adminStartup.data.shouldQuit) {
        app.quit();
        return;
    }

    // 2. Защита от повторного запуска
    const isPrimaryInstance = acquireSingleInstanceLock(() => {
        openMainWindow();
    });

    if (!isPrimaryInstance) {
        app.quit();
        return;
    }

    // 3. Основной процесс: поднимаем инфраструктуру Electron и запускаем сценарий prepare.js
    await app.whenReady();

    registerIpcHandlers();
    initTray();

    if (!getIsAdmin()) {
        showSystemNotification(
            LIMITED_MODE_NOTICE.TITLE,
            LIMITED_MODE_NOTICE.BODY,
        );
    }

    await runPrepareScenario();

    // Не завершаем программу при закрытии index.html — оставляем работать в трее
    app.on('window-all-closed', (event) => {
        event.preventDefault();
    });

    app.on('before-quit', () => {
        destroyTray();
    });

    // Гарантированная очистка временных файлов (appState.json, pidsList.json) перед завершением процесса
    app.on('will-quit', (event) => {
        if (isQuittingCleanupDone) {
            return;
        }

        event.preventDefault();
        cleanupWorkspaceState().finally(() => {
            isQuittingCleanupDone = true;
            app.quit();
        });
    });
}

bootstrap();

