// ./src/OS/adminChecker.js
import path from 'node:path';
import { execFile } from 'node:child_process';
import {
  ADMIN_CHECK_CMD,
  ELEVATION_CMD,
} from '@/common/constants/adminConstants.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Экранирует строку для безопасной передачи в одинарных кавычках PowerShell.
 *
 * @param {string} value - Исходная строка.
 * @returns {string} Экранированная строка в одинарных кавычках.
 */
function quotePsArg(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * Возвращает полный путь к системной утилите fltmc.exe.
 *
 * @returns {string} Абсолютный путь к fltmc.exe.
 */
function getFltmcPath() {
  const sysRoot = process.env.SystemRoot || 'C:\\Windows';
  return path.join(sysRoot, 'System32', ADMIN_CHECK_CMD.WIN_COMMAND);
}

/**
 * Проверяет наличие повышенных прав (администратора / root) у текущего процесса.
 *
 * @returns {Promise<{ ok: boolean, data?: boolean, error?: string }>} Результат проверки.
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
      resolve({ ok: false, error: error.message });
    }
  });
}

/**
 * Запускает новый экземпляр приложения с правами администратора через UAC (Windows).
 *
 * @param {string} execPath - Путь к исполняемому файлу (process.execPath).
 * @param {string[]} [args=[]] - Аргументы запуска.
 * @returns {Promise<{ ok: boolean, data?: { launched: boolean }, error?: string }>} Результат запуска.
 */
export function relaunchElevated(execPath, args = []) {
  return new Promise((resolve) => {
    try {
      if (process.platform !== 'win32' || !isNonEmptyString(execPath)) {
        resolve({ ok: true, data: { launched: false } });
        return;
      }

      const safePath = quotePsArg(execPath);
      const validArgs = Array.isArray(args)
        ? args.filter(isNonEmptyString)
        : [];
      const argListPart =
        validArgs.length > 0
          ? ` -ArgumentList ${validArgs.map(quotePsArg).join(',')}`
          : '';
      const psScript = `Start-Process -FilePath ${safePath}${argListPart} -Verb RunAs`;

      execFile(
        ELEVATION_CMD.SHELL,
        [...ELEVATION_CMD.BASE_ARGS, psScript],
        (error, _stdout, stderr) => {
          if (!error) {
            resolve({ ok: true, data: { launched: true } });
            return;
          }

          const details =
            `${error.message || ''} ${stderr || ''}`.toLowerCase();
          const isCanceled =
            error.code === ELEVATION_CMD.UAC_CANCELED_CODE ||
            details.includes(ELEVATION_CMD.UAC_CANCELED_TEXT);

          if (isCanceled) {
            resolve({ ok: true, data: { launched: false } });
            return;
          }

          console.error(
            '[adminChecker] Ошибка запуска процесса с повышением прав:',
            error,
          );
          resolve({ ok: false, error: error.message });
        },
      );
    } catch (error) {
      console.error('[adminChecker] Исключение при вызове UAC:', error);
      resolve({ ok: false, error: error.message });
    }
  });
}
