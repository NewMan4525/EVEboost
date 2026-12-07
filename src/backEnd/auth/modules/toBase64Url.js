// ./src/backEnd/auth/modules/toBase64Url.js
/**
 * Кодирует буфер в формат Base64URL без символов выравнивания.
 * @param {Buffer} buffer Исходный буфер байтов.
 * @returns {string} Строка в формате Base64URL.
 */
export function toBase64Url(buffer) {
    return buffer
        .toString('base64')
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replaceAll('=', '');
}
