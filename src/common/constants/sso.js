// ./src/common/constants/sso.js
const CALLBACK_PORT = 45123;
const CALLBACK_PATH = '/callback';

export const EVE_SSO = Object.freeze({
    CLIENT_ID: 'ВАШ_CLIENT_ID_С_ПОРТАЛА_CCP',
    AUTH_URL: 'https://eveonline.com',
    TOKEN_URL: 'https://eveonline.com',
    JWKS_URL: 'https://eveonline.com',
    ISSUER: 'https://eveonline.com',
    CALLBACK_PORT,
    CALLBACK_PATH,
    REDIRECT_URI: `http://127.0.0.1:${CALLBACK_PORT}${CALLBACK_PATH}`,
    DEFAULT_SCOPES: ['publicData'],
    AUTH_TIMEOUT_MS: 180000,
});
