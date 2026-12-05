// ./src/backEnd/authProcesses/ssoTokenVerifier.js

import { createPublicKey, createVerify } from 'node:crypto';
import { EVE_SSO } from '../../common/constants.js';

let cachedKeys = null;

/**
 * Загружает и кэширует публичные ключи JWKS с сервера CCP.
 * @param {boolean} forceReload Принудительно обновить кэш ключей.
 * @returns {Promise<Array<object> | null>} Массив JWK-ключей или null.
 */
async function getJwksKeys(forceReload = false) {
    if (cachedKeys && !forceReload) return cachedKeys;

    try {
        const response = await fetch(EVE_SSO.JWKS_URL);
        if (!response.ok) return null;

        const data = await response.json();
        if (!Array.isArray(data.keys)) return null;

        cachedKeys = data.keys;
        return cachedKeys;
    } catch (err) {
        console.error('[ssoTokenVerifier]', err.message);
        return null;
    }
}

/**
 * Декодирует Base64URL строку в JSON-объект.
 * @param {string} segment Сегмент JWT.
 * @returns {object | null} Распарсенный объект или null.
 */
function parseJwtSegment(segment) {
    try {
        const json = Buffer.from(segment, 'base64url').toString('utf8');
        return JSON.parse(json);
    } catch {
        return null;
    }
}

/**
 * Проверяет подпись JWT, срок жизни и возвращает данные персонажа.
 * @param {string} accessToken JWT access_token от EVE SSO.
 * @returns {Promise<{ characterId: number, characterName: string, ownerHash: string, scopes: string[], expiresAt: number } | null>} Данные персонажа или null.
 */
export async function verifyAndDecodeToken(accessToken) {
    if (typeof accessToken !== 'string') return null;

    const parts = accessToken.split('.');
    if (parts.length !== 3) return null;

    const [headerB64, payloadB64, signatureB64] = parts;
    const header = parseJwtSegment(headerB64);
    const payload = parseJwtSegment(payloadB64);

    if (!header || !payload || header.alg !== 'RS256') return null;

    const nowSec = Math.floor(Date.now() / 1000);
    if (
        payload.iss !== EVE_SSO.ISSUER ||
        typeof payload.exp !== 'number' ||
        payload.exp <= nowSec
    ) {
        return null;
    }

    let keys = await getJwksKeys(false);
    let jwk = keys?.find((k) => k.kid === header.kid);

    if (!jwk) {
        keys = await getJwksKeys(true);
        jwk = keys?.find((k) => k.kid === header.kid);
    }
    if (!jwk) return null;

    try {
        const publicKey = createPublicKey({ key: jwk, format: 'jwk' });
        const verifier = createVerify('RSA-SHA256');
        verifier.update(`${headerB64}.${payloadB64}`);
        verifier.end();

        const isValidSignature = verifier.verify(
            publicKey,
            Buffer.from(signatureB64, 'base64url'),
        );
        if (!isValidSignature) return null;

        const characterId = Number(
            String(payload.sub ?? '').replace('CHARACTER:EVE:', ''),
        );
        if (!Number.isInteger(characterId) || characterId <= 0) return null;

        return {
            characterId,
            characterName: String(payload.name ?? ''),
            ownerHash: String(payload.owner ?? ''),
            scopes: Array.isArray(payload.scp)
                ? payload.scp
                : [payload.scp].filter(Boolean),
            expiresAt: payload.exp * 1000,
        };
    } catch (err) {
        console.error('[ssoTokenVerifier]', err.message);
        return null;
    }
}
