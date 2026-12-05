// ./src/backEnd/authProcesses/ssoAuthenticator.js

import { shell } from 'electron';
import { EVE_SSO } from '../../common/constants.js';
import { generatePkceData } from './pkceGenerator.js';
import { waitForAuthCode } from './ssoCallbackServer.js';
import { exchangeCodeForTokens } from './ssoTokenExchanger.js';
import { verifyAndDecodeToken } from './ssoTokenVerifier.js';

/**
 * Формирует URL авторизации EVE SSO с параметрами PKCE.
 * @param {string} state Анти-CSRF строка.
 * @param {string} codeChallenge Хэш PKCE verifier.
 * @param {string[]} scopes Список запрашиваемых ESI scopes.
 * @returns {string} Полный URL для открытия в браузере.
 */
function buildAuthorizeUrl(state, codeChallenge, scopes) {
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

/**
 * Проводит полный цикл OAuth 2.0 PKCE авторизации пользователя через системный браузер.
 * @param {string[]} [scopes=EVE_SSO.DEFAULT_SCOPES] Запрашиваемые права доступа ESI.
 * @returns {Promise<{ character: object, tokens: { access_token: string, refresh_token: string, expires_in: number } } | null>} Профиль персонажа и токены или null при неудаче.
 */
export async function loginWithEveSso(scopes = EVE_SSO.DEFAULT_SCOPES) {
    const pkce = generatePkceData();
    if (!pkce) return null;

    const authUrl = buildAuthorizeUrl(pkce.state, pkce.codeChallenge, scopes);
    const codePromise = waitForAuthCode(pkce.state);

    try {
        await shell.openExternal(authUrl);
    } catch (err) {
        console.error('[ssoAuthenticator]', err.message);
        return null;
    }

    const code = await codePromise;
    if (!code) return null;

    const tokens = await exchangeCodeForTokens(code, pkce.codeVerifier);
    if (!tokens) return null;

    const character = await verifyAndDecodeToken(tokens.access_token);
    if (!character) return null;

    return { character, tokens };
}
