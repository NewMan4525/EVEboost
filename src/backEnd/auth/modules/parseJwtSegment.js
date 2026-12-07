// ./src/backEnd/auth/modules/parseJwtSegment.js

/**
 * Декодирует Base64URL строку в JSON-объект.
 * @param {string} segment Сегмент JWT.
 * @returns {object | null} Распарсенный объект или null.
 */
export function parseJwtSegment(segment) {
    try {
        const json = Buffer.from(segment, 'base64url').toString('utf8');
        return JSON.parse(json);
    } catch {
        return null;
    }
}
