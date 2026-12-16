// ./src/common/constants/appDetailsConstants.js

/**
 * Публичные реквизиты зарегистрированного приложения EVE Online (OAuth 2.0 / PKCE).
 */
export const EVE_SSO_APP = Object.freeze({
  CLIENT_ID: 'ec0854a95ece4f499ed6e67abd0f92c8',
  CALLBACK_URL: 'http://localhost:8000/callback',
  CALLBACK_HOST: 'localhost',
  CALLBACK_PORT: 8000,
  CALLBACK_PATH: '/callback',
  SCOPES: Object.freeze([
    'esi-location.read_location.v1',
    'esi-location.read_ship_type.v1',
    'esi-location.read_online.v1',
  ]),
});
