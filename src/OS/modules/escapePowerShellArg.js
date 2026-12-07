// ./src/OS/modules/escapePowerShellArg.js

/**
 * Экранирует строку аргумента для безопасной передачи в PowerShell Start-Process.
 *
 * @param {string} value Исходный аргумент командной строки.
 * @returns {string} Экранированная строка в одинарных кавычках.
 */
export function escapePowerShellArg(value) {
    return `'${String(value).replace(/'/g, "''")}'`;
}
