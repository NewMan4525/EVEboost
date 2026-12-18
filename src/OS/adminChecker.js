// ./src/OS/adminChecker.js
import { execFile } from 'node:child_process';
import {
  ADMIN_CHECK_CMD,
  ELEVATION_CMD,
} from '@/common/constants/adminConstants.js';
import {
  buildElevationScript,
  getFltmcPath,
  isUacCanceledError,
} from '@/OS/modules/adminCheckerFunctions.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Проверяет наличие повышенных прав (администратора / root) у текущего процесса.
 *
 * @returns {Promise<{ ok: true, data: boolean } | { ok: false, error: string }>} Результат проверки.
 */
export function hasAdminRights() {
  return new Promise((resolve) => {
    try {
      if (process.platform !== 'win32') {
        const isRoot =
          typeof process.getuid === 'function' && process.getuid() === 0;
        resolve({ ok: true, data: isRoot });
        return;
      }

      execFile(
        getFltmcPath(),
        [...ADMIN_CHECK_CMD.WIN_ARGS],
        { windowsHide: true, timeout: ADMIN_CHECK_CMD.TIMEOUT_MS },
        (error) => {
          resolve({ ok: true, data: !error });
        },
      );
    } catch (error) {
      console.error(
        '[adminChecker] Ошибка при проверке прав администратора:',
        error,
      );
      resolve({
        ok: false,
        error: error instanceof Error ? error.message : 'Ошибка проверки прав',
      });
    }
  });
}

/**
 * Запускает новый экземпляр приложения с правами администратора через UAC (Windows).
 *
 * @param {string} execPath - Путь к исполняемому файлу (process.execPath).
 * @param {string[]} [args=[]] - Аргументы запуска.
 * @returns {Promise<{ ok: true, data: { launched: boolean } } | { ok: false, error: string }>} Результат запуска.
 */
export function relaunchElevated(execPath, args = []) {
  return new Promise((resolve) => {
    try {
      if (process.platform !== 'win32' || !isNonEmptyString(execPath)) {
        resolve({ ok: true, data: { launched: false } });
        return;
      }

      const psScript = buildElevationScript(execPath, args);
      execFile(
        ELEVATION_CMD.SHELL,
        [...ELEVATION_CMD.BASE_ARGS, psScript],
        (error, _stdout, stderr) => {
          if (!error) {
            resolve({ ok: true, data: { launched: true } });
            return;
          }

          if (isUacCanceledError(error, stderr)) {
            resolve({ ok: true, data: { launched: false } });
            return;
          }

          console.error(
            '[adminChecker] Ошибка запуска процесса с повышением прав:',
            error,
          );
          resolve({
            ok: false,
            error:
              error instanceof Error ? error.message : 'Ошибка запуска UAC',
          });
        },
      );
    } catch (error) {
      console.error('[adminChecker] Исключение при вызове UAC:', error);
      resolve({
        ok: false,
        error: error instanceof Error ? error.message : 'Исключение UAC',
      });
    }
  });
}
