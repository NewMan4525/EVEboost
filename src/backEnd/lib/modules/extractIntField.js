// ./src/backEnd/lib/modules/extractIntField.js

/**
 * Быстро извлекает положительное целое число по шаблону ключа из строки JSON
 * без полного парсинга объекта.
 *
 * @param {string} line Строка JSONL.
 * @param {string} fieldPattern Шаблон поля (например, '"graphicID"').
 * @returns {number} Извлечённое число или -1, если поле не найдено.
 */
export function extractIntField(line, fieldPattern) {
    const idx = line.indexOf(fieldPattern);
    if (idx === -1) return -1;

    let pos = idx + fieldPattern.length;
    const len = line.length;

    while (
        pos < len &&
        (line.charCodeAt(pos) <= 32 || line.charCodeAt(pos) === 58)
    ) {
        pos++;
    }

    let num = 0;
    let hasDigits = false;
    while (pos < len) {
        const code = line.charCodeAt(pos) - 48;
        if (code >= 0 && code <= 9) {
            num = num * 10 + code;
            hasDigits = true;
            pos++;
        } else {
            break;
        }
    }
    return hasDigits ? num : -1;
}
