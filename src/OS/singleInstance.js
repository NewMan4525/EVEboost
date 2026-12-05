// ./src/OS/singleInstance.js
import { app } from 'electron';

/**
 * Гарантирует запуск только одного экземпляра приложения.
 *
 * @param {Function} [onSecondInstance] - Колбэк при попытке повторного запуска.
 * @returns {boolean} true, если это основной экземпляр; false — если дубликат или ошибка.
 */
export function ensureSingleInstance(onSecondInstance) {
    try {
        const gotTheLock = app.requestSingleInstanceLock();

        if (!gotTheLock) {
            app.exit(0);
            return false;
        }

        app.on('second-instance', (_event, commandLine, workingDirectory) => {
            try {
                if (typeof onSecondInstance === 'function') {
                    onSecondInstance(commandLine, workingDirectory);
                }
            } catch (error) {
                console.error(
                    '[singleInstance] Ошибка в обработчике second-instance:',
                    error.message,
                );
            }
        });

        return true;
    } catch (error) {
        console.error(
            '[singleInstance] Ошибка блокировки экземпляра:',
            error.message,
        );
        return false;
    }
}
