// ./src/backEnd/auth/modules/refreshAccessToken.js
import { EVE_SSO } from '@/common/constants/sso.js';

import { requestTokens } from './requestTokens.js';

/**
 * Обновляет истёкший access_token по сохранённому refresh_token.
 * @param {string} refreshToken Действующий refresh_token.
 * @returns {Promise<{ access_token: string, refresh_token: string, expires_in: number } | null>} Новые токены или null.
 */
export async function refreshAccessToken(refreshToken) {
    if (!refreshToken) return null;

    const params = new URLSearchParams({
        grant_type: 'refresh_token',
        client_id: EVE_SSO.CLIENT_ID,
        refresh_token: refreshToken,
    });

    return requestTokens(params);
}
