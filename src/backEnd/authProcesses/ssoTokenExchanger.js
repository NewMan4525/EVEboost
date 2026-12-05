// ./src/backEnd/authProcesses/ssoTokenExchanger.js

import { EVE_SSO } from '../../common/constants.js';

/**
 * Отправляет запрос на токен-эндпоинт CCP с параметрами form-urlencoded.
 * @param {URLSearchParams} params Тело запроса.
 * @returns {Promise<{ access_token: string, refresh_token: string, expires_in: number } | null>} Объект токенов или null.
 */
async function requestTokens(params) {
    try {
        const response = await fetch(EVE_SSO.TOKEN_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                Host: 'https://eveonline.com',
            },
            body: params.toString(),
        });

        if (!response.ok) {
            console.error(
                '[ssoTokenExchanger]',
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
        console.error('[ssoTokenExchanger]', err.message);
        return null;
    }
}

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
