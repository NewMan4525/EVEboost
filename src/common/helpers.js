// ./src/common/helpers.js
/**
 * Проверяет, является ли значение непустой строкой (с учётом пробелов).
 *
 * @param {unknown} value - Проверяемое значение.
 * @returns {value is string} True, если это непустая строка.
 */
export function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Проверяет, является ли значение целым положительным числом (> 0).
 *
 * @param {unknown} value - Проверяемое значение.
 * @returns {value is number} True, если это целое число больше нуля.
 */
export function isPositiveInt(value) {
  return Number.isInteger(value) && value > 0;
}

/**
 * Проверяет, является ли значение обычным объектом (не null и не массивом).
 *
 * @param {unknown} value - Проверяемое значение.
 * @returns {value is Record<string, unknown>} True, если это простой объект.
 */
export function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Экранирует строку для безопасной передачи в одинарных кавычках PowerShell.
 *
 * @param {unknown} value - Исходное значение.
 * @returns {string} Экранированная строка в одинарных кавычках.
 */
export function escapePowerShellArg(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}
