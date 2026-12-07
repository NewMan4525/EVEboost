// ./src/backEnd/auth/modules/loginWithEveSso.js
import { shell } from 'electron';
import { EVE_SSO } from '@/common/constants.js';
import { generatePkceData } from './generatePkceData.js';
import { waitForAuthCode } from './waitForAuthCode.js';
import { exchangeCodeForTokens } from './exchangeCodeForTokens.js';
import { verifyAndDecodeToken } from './verifyAndDecodeToken.js';
import { buildAuthorizeUrl } from './buildAuthorizeUrl.js';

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
        console.error('[loginWithEveSso]', err.message);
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
