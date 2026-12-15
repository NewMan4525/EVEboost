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
