// ./src/backEnd/auth/modules/exchangeCodeForTokens.js
import { EVE_SSO } from '@/common/constants/sso.js';

import { requestTokens } from './requestTokens.js';

/**
 * Обменивает одноразовый code на пару access_token и refresh_token.
 * @param {string} code Код авторизации из callback.
 * @param {string} codeVerifier Исходный PKCE verifier.
 * @returns {Promise<{ access_token: string, refresh_token: string, expires_in: number } | null>} Токены или null.
 */
export async function exchangeCodeForTokens(code, codeVerifier) {
    if (!code || !codeVerifier) return null;

    const params = new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: EVE_SSO.CLIENT_ID,
        code,
        code_verifier: codeVerifier,
    });

    return requestTokens(params);
}
