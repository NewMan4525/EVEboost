// ./src/electron/singleInstance.js
import { app } from 'electron';

/**
 * Запрашивает блокировку единственного экземпляра приложения
 * и регистрирует обработчик повторного запуска.
 *
 * @param {() => void} [onSecondInstance] Коллбэк, вызываемый в основном процессе при попытке открыть дубль.
 * @returns {boolean} true, если текущий процесс основной; false, если это дубль или произошла ошибка.
 */
export function acquireSingleInstanceLock(onSecondInstance) {
  try {
    const gotTheLock = app.requestSingleInstanceLock();

    if (!gotTheLock) {
      return false;
    }

    if (typeof onSecondInstance === 'function') {
      app.on('second-instance', () => {
        try {
          onSecondInstance();
        } catch (callbackError) {
          console.error(
            '[singleInstance] Ошибка в обработчике second-instance:',
            callbackError,
          );
        }
      });
    }

    return true;
  } catch (error) {
    console.error(
      '[singleInstance] Ошибка при запросе блокировки экземпляра:',
      error,
    );
    return false;
  }
}
