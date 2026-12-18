// ./src/frontEnd/modules/domElements.js
import { UI_ELEMENT_IDS } from '@/common/constants/uiConstants.js';

/**
 * Возвращает типизированный набор ссылок на элементы DOM главного окна.
 *
 * @returns {{
 *   quitBtn: HTMLElement | null,
 *   settingsForm: HTMLFormElement | null,
 *   adminBadge: HTMLElement | null,
 *   evePathInput: HTMLInputElement | null,
 *   eveSettingsPathInput: HTMLInputElement | null,
 *   autoUpdateInput: HTMLInputElement | null,
 *   autoLaunchInput: HTMLInputElement | null,
 *   autoSearchCharsInput: HTMLInputElement | null,
 *   tryZipInput: HTMLInputElement | null,
 *   browseEveBtn: HTMLElement | null,
 *   browseEveSettingsBtn: HTMLElement | null,
 *   settingsStatus: HTMLElement | null,
 *   sdePromptRow: HTMLElement | null,
 *   sdeConsentInput: HTMLInputElement | null,
 *   sdePromptLabel: HTMLElement | null,
 *   ssoSection: HTMLElement | null,
 *   ssoMessage: HTMLElement | null,
 *   ssoFoundControls: HTMLElement | null,
 *   ssoNotFoundControls: HTMLElement | null,
 *   ssoAuthorizeBtn: HTMLButtonElement | null,
 *   ssoScanBtn: HTMLElement | null
 * }} Объект ссылок на DOM-элементы.
 */
export function getUiElements() {
  return {
    quitBtn: document.getElementById(UI_ELEMENT_IDS.QUIT_BTN),
    settingsForm: /** @type {HTMLFormElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.SETTINGS_FORM)
    ),
    adminBadge: document.getElementById(UI_ELEMENT_IDS.ADMIN_BADGE),
    evePathInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.EVE_PATH_INPUT)
    ),
    eveSettingsPathInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.EVE_SETTINGS_PATH_INPUT)
    ),
    autoUpdateInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.AUTO_UPDATE_INPUT)
    ),
    autoLaunchInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.AUTO_LAUNCH_INPUT)
    ),
    autoSearchCharsInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.AUTO_SEARCH_CHARS_INPUT)
    ),
    tryZipInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.TRY_ZIP_INPUT)
    ),
    browseEveBtn: document.getElementById(UI_ELEMENT_IDS.BROWSE_EVE_BTN),
    browseEveSettingsBtn: document.getElementById(
      UI_ELEMENT_IDS.BROWSE_EVE_SETTINGS_BTN,
    ),
    settingsStatus: document.getElementById(UI_ELEMENT_IDS.SETTINGS_STATUS),
    sdePromptRow: document.getElementById(UI_ELEMENT_IDS.SDE_PROMPT_ROW),
    sdeConsentInput: /** @type {HTMLInputElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.SDE_CONSENT_INPUT)
    ),
    sdePromptLabel: document.getElementById(UI_ELEMENT_IDS.SDE_PROMPT_LABEL),
    ssoSection: document.getElementById(UI_ELEMENT_IDS.SSO_SECTION),
    ssoMessage: document.getElementById(UI_ELEMENT_IDS.SSO_MESSAGE),
    ssoFoundControls: document.getElementById(
      UI_ELEMENT_IDS.SSO_FOUND_CONTROLS,
    ),
    ssoNotFoundControls: document.getElementById(
      UI_ELEMENT_IDS.SSO_NOT_FOUND_CONTROLS,
    ),
    ssoAuthorizeBtn: /** @type {HTMLButtonElement | null} */ (
      document.getElementById(UI_ELEMENT_IDS.SSO_AUTHORIZE_BTN)
    ),
    ssoScanBtn: document.getElementById(UI_ELEMENT_IDS.SSO_SCAN_BTN),
  };
}
