// ./src/backEnd/authProcesses/pkceGenerator.js

import { createHash, randomBytes } from 'node:crypto';

/**
 * Кодирует буфер в формат Base64URL без символов выравнивания.
 * @param {Buffer} buffer Исходный буфер байтов.
 * @returns {string} Строка в формате Base64URL.
 */
function toBase64Url(buffer) {
    return buffer
        .toString('base64')
        .replaceAll('+', '-')
        .replaceAll('/', '_')
        .replaceAll('=', '');
}

/**
 * Генерирует параметры PKCE и анти-CSRF строку state для OAuth 2.0.
 * @returns {{ state: string, codeVerifier: string, codeChallenge: string } | null} Данные PKCE или null при ошибке.
 */
export function generatePkceData() {
    try {
        const state = toBase64Url(randomBytes(16));
        const codeVerifier = toBase64Url(randomBytes(32));
        const challengeBuffer = createHash('sha256')
            .update(codeVerifier)
            .digest();
        const codeChallenge = toBase64Url(challengeBuffer);

        return { state, codeVerifier, codeChallenge };
    } catch (err) {
        console.error('[pkceGenerator]', err.message);
        return null;
    }
}
