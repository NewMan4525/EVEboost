// ./src/backEnd/auth/modules/getJwksKeys.js
import { EVE_SSO } from '@/common/constants/sso.js';

let cachedKeys = null;

/**
 * Загружает и кэширует публичные ключи JWKS с сервера CCP.
 * @param {boolean} [forceReload=false] Принудительно обновить кэш ключей.
 * @returns {Promise<Array<object> | null>} Массив JWK-ключей или null.
 */
export async function getJwksKeys(forceReload = false) {
    if (cachedKeys && !forceReload) return cachedKeys;

    try {
        const response = await fetch(EVE_SSO.JWKS_URL);
        if (!response.ok) return null;

        const data = await response.json();
        if (!Array.isArray(data.keys)) return null;

        cachedKeys = data.keys;
        return cachedKeys;
    } catch (err) {
        console.error('[getJwksKeys]', err.message);
        return null;
    }
}
