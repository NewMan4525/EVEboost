// ./src/frontEnd/modules/ssoDiscoveryView.js
import {
  SSO_DISCOVERY_STATUS,
  UI_TEXT,
} from '@/common/constants/uiConstants.js';

/** @type {Array<{ charName: string, charId: number }>} */
let discoveredCharacters = [];

/**
 * Возвращает список найденных неавторизованных персонажей.
 *
 * @returns {Array<{ charName: string, charId: number }>} Массив персонажей.
 */
export function getDiscoveredCharacters() {
  return discoveredCharacters;
}

/**
 * Скрывает секцию поиска и авторизации персонажей.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 */
export function hideSsoSection(ui) {
  if (ui.ssoSection) {
    ui.ssoSection.hidden = true;
  }
}

/**
 * Переключает состояние кнопки запуска авторизации EVE SSO.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {boolean} isLoading - Флаг активного процесса авторизации.
 */
export function setSsoAuthLoading(ui, isLoading) {
  if (ui.ssoAuthorizeBtn) {
    ui.ssoAuthorizeBtn.disabled = isLoading;
  }
  if (isLoading && ui.ssoMessage) {
    ui.ssoMessage.textContent = UI_TEXT.SSO_OPENING_BROWSER;
  }
}

/**
 * Отображает результат сканирования персонажей EVE Online.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {{
 *   status: string,
 *   unauthorized?: Array<{ charName: string, charId: number }>,
 *   searchPath?: string
 * }} data - Результат сканирования.
 */
export function applySsoDiscoveryResult(ui, data) {
  if (
    !ui.ssoSection ||
    !ui.ssoMessage ||
    !ui.ssoFoundControls ||
    !ui.ssoNotFoundControls
  ) {
    return;
  }

  if (data.status === SSO_DISCOVERY_STATUS.NEW_FOUND) {
    discoveredCharacters = data.unauthorized ?? [];
    const names = discoveredCharacters.map((c) => c.charName).join(', ');
    ui.ssoMessage.textContent = `${UI_TEXT.SSO_FOUND_PREFIX}${names}.`;
    ui.ssoFoundControls.hidden = false;
    ui.ssoNotFoundControls.hidden = true;
    ui.ssoSection.hidden = false;
    return;
  }

  if (data.status === SSO_DISCOVERY_STATUS.NOT_FOUND) {
    discoveredCharacters = [];
    const checkedInfo = data.searchPath
      ? ` (проверен путь: ${data.searchPath})`
      : '';
    ui.ssoMessage.textContent = `${UI_TEXT.SSO_NOT_FOUND_PREFIX}${checkedInfo}${UI_TEXT.SSO_NOT_FOUND_SUFFIX}`;
    ui.ssoFoundControls.hidden = true;
    ui.ssoNotFoundControls.hidden = false;
    ui.ssoSection.hidden = false;
    return;
  }

  discoveredCharacters = [];
  ui.ssoFoundControls.hidden = true;
  ui.ssoNotFoundControls.hidden = true;
  ui.ssoSection.hidden = true;
}

/**
 * Запускает поиск персонажей на диске и обновляет интерфейс.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {string} [customPath=''] - Пользовательский путь к настройкам EVE.
 */
export async function runCharacterSearch(ui, customPath = '') {
  if (!ui.autoSearchCharsInput?.checked) {
    hideSsoSection(ui);
    return;
  }

  if (ui.ssoSection) ui.ssoSection.hidden = false;
  if (ui.ssoMessage) ui.ssoMessage.textContent = UI_TEXT.SSO_SEARCHING;
  if (ui.ssoFoundControls) ui.ssoFoundControls.hidden = true;
  if (ui.ssoNotFoundControls) ui.ssoNotFoundControls.hidden = true;

  try {
    if (typeof window.electronAPI?.scanEveCharacters !== 'function') {
      throw new Error(UI_TEXT.SSO_IPC_UNAVAILABLE);
    }

    const res = await window.electronAPI.scanEveCharacters(customPath);
    if (res?.ok && res.data) {
      applySsoDiscoveryResult(ui, res.data);
      return;
    }

    if (ui.ssoMessage) {
      ui.ssoMessage.textContent = `${UI_TEXT.SSO_SEARCH_ERROR_PREFIX}${res?.error ?? UI_TEXT.SSO_UNKNOWN_ERROR}`;
    }
    if (ui.ssoFoundControls) ui.ssoFoundControls.hidden = true;
    if (ui.ssoNotFoundControls) ui.ssoNotFoundControls.hidden = false;
    if (ui.ssoSection) ui.ssoSection.hidden = false;
  } catch (error) {
    console.error('[UI] Ошибка поиска персонажей:', error);
    if (ui.ssoMessage) {
      const details =
        error instanceof Error
          ? error.message
          : UI_TEXT.SSO_SEARCH_FALLBACK_ERROR;
      ui.ssoMessage.textContent = `${UI_TEXT.ERROR_PREFIX}${details}`;
    }
  }
}
