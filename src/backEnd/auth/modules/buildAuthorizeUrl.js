// ./src/backEnd/auth/modules/buildAuthorizeUrl.js
import { EVE_SSO } from '@/common/constants/sso.js';

/**
 * Формирует URL авторизации EVE SSO с параметрами PKCE.
 * @param {string} state Анти-CSRF строка.
 * @param {string} codeChallenge Хэш PKCE verifier.
 * @param {string[]} scopes Список запрашиваемых ESI scopes.
 * @returns {string} Полный URL для открытия в браузере.
 */
export function buildAuthorizeUrl(state, codeChallenge, scopes) {
    const url = new URL(EVE_SSO.AUTH_URL);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('redirect_uri', EVE_SSO.REDIRECT_URI);
    url.searchParams.set('client_id', EVE_SSO.CLIENT_ID);
    url.searchParams.set('scope', scopes.join(' '));
    url.searchParams.set('state', state);
    url.searchParams.set('code_challenge', codeChallenge);
    url.searchParams.set('code_challenge_method', 'S256');
    return url.toString();
}
