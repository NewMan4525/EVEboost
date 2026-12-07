// ./src/backEnd/auth/modules/requestTokens.js
import { EVE_SSO } from '@/common/constants/sso.js';

/**
 * Отправляет запрос на токен-эндпоинт CCP с параметрами form-urlencoded.
 * @param {URLSearchParams} params Тело запроса.
 * @returns {Promise<{ access_token: string, refresh_token: string, expires_in: number } | null>} Объект токенов или null.
 */
export async function requestTokens(params) {
    try {
        const response = await fetch(EVE_SSO.TOKEN_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params.toString(),
        });

        if (!response.ok) {
            console.error(
                '[requestTokens]',
                `HTTP ${response.status}: ${await response.text()}`,
            );
            return null;
        }

        const data = await response.json();
        if (!data.access_token || !data.refresh_token) return null;

        return {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_in: Number(data.expires_in) || 1200,
        };
    } catch (err) {
        console.error('[requestTokens]', err.message);
        return null;
    }
}
