// ./src/backEnd/auth/modules/generatePkceData.js
import { createHash, randomBytes } from 'node:crypto';
import { toBase64Url } from './toBase64Url.js';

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
        console.error('[generatePkceData]', err.message);
        return null;
    }
}
