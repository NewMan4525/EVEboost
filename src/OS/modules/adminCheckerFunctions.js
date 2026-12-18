// ./src/OS/modules/adminCheckerFunctions.js
import path from 'node:path';
import {
  ADMIN_CHECK_CMD,
  ELEVATION_CMD,
} from '@/common/constants/adminConstants.js';
import { escapePowerShellArg, isNonEmptyString } from '@/common/helpers.js';

/**
 * Возвращает полный путь к системной утилите fltmc.exe.
 *
 * @returns {string} Абсолютный путь к fltmc.exe.
 */
export function getFltmcPath() {
  const sysRoot = process.env.SystemRoot || 'C:\\Windows';
  return path.join(sysRoot, 'System32', ADMIN_CHECK_CMD.WIN_COMMAND);
}

/**
 * Формирует строку команды PowerShell для запуска процесса с правами администратора.
 *
 * @param {string} execPath - Путь к исполняемому файлу.
 * @param {string[]} [args=[]] - Аргументы командной строки.
 * @returns {string} Скрипт для передачи в PowerShell -Command.
 */
export function buildElevationScript(execPath, args = []) {
  const safePath = escapePowerShellArg(execPath);
  const validArgs = Array.isArray(args) ? args.filter(isNonEmptyString) : [];
  const argListPart =
    validArgs.length > 0
      ? ` -ArgumentList ${validArgs.map(escapePowerShellArg).join(',')}`
      : '';
  return `Start-Process -FilePath ${safePath}${argListPart} -Verb RunAs`;
}

/**
 * Проверяет, была ли ошибка UAC вызвана отменой запроса пользователем.
 *
 * @param {Error & { code?: number | string }} error - Объект ошибки execFile.
 * @param {string} [stderr=''] - Вывод потока ошибок.
 * @returns {boolean} True, если пользователь отменил запрос UAC.
 */
export function isUacCanceledError(error, stderr = '') {
  const details = `${error.message || ''} ${stderr || ''}`.toLowerCase();
  return (
    error.code === ELEVATION_CMD.UAC_CANCELED_CODE ||
    details.includes(ELEVATION_CMD.UAC_CANCELED_TEXT)
  );
}
