// ./src/frontEnd/modules/settingsFormView.js
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { UI_CSS_CLASSES, UI_TEXT } from '@/common/constants/uiConstants.js';

/** @type {Record<string, any> | null} */
let currentSettings = null;

/** @type {{ mode: 'download' | 'retry', message: string } | null} */
let activeSdePrompt = null;

/**
 * Возвращает текущие загруженные настройки.
 *
 * @returns {Record<string, any> | null} Объект настроек или null.
 */
export function getCurrentSettings() {
  return currentSettings;
}

/**
 * Возвращает текущий активный запрос SDE.
 *
 * @returns {{ mode: 'download' | 'retry', message: string } | null} Данные запроса или null.
 */
export function getActiveSdePrompt() {
  return activeSdePrompt;
}

/**
 * Обновляет бейдж статуса прав администратора.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {boolean} isAdmin - Наличие прав администратора.
 */
export function updateAdminBadge(ui, isAdmin) {
  if (!ui.adminBadge) return;
  ui.adminBadge.textContent = `${UI_TEXT.ADMIN_BADGE_PREFIX}${isAdmin}`;
  ui.adminBadge.classList.toggle(UI_CSS_CLASSES.BADGE_ADMIN, isAdmin);
  ui.adminBadge.classList.toggle(UI_CSS_CLASSES.BADGE_LIMITED, !isAdmin);
}

/**
 * Заполняет поля формы настроек переданными значениями.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {Record<string, any>} settings - Объект настроек.
 */
export function populateSettingsForm(ui, settings) {
  currentSettings = settings;
  if (ui.evePathInput) {
    ui.evePathInput.value = settings.system.eveFolderPath ?? '';
  }
  if (ui.eveSettingsPathInput) {
    ui.eveSettingsPathInput.value = settings.system.eveSettingsPath ?? '';
  }
  if (ui.autoUpdateInput) {
    ui.autoUpdateInput.checked = Boolean(settings.system.autoUpdate);
  }
  if (ui.autoLaunchInput) {
    ui.autoLaunchInput.checked = Boolean(settings.system.autoLaunchEve);
  }
  if (ui.autoSearchCharsInput) {
    ui.autoSearchCharsInput.checked = Boolean(
      settings.system.autoSearchChars ??
      DEFAULT_SETTINGS.system.autoSearchChars,
    );
  }
  if (ui.tryZipInput) {
    ui.tryZipInput.value = String(
      settings.system.countTryLoadZip ??
        DEFAULT_SETTINGS.system.countTryLoadZip,
    );
  }
}

/**
 * Собирает и нормализует обновлённый объект настроек из полей формы.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {Record<string, any> | null} baseSettings - Исходные настройки.
 * @returns {Record<string, any> | null} Новый объект настроек или null.
 */
export function collectUpdatedSettings(ui, baseSettings) {
  if (!baseSettings) return null;

  const updated = structuredClone(baseSettings);
  updated.system.eveFolderPath = ui.evePathInput?.value.trim() ?? '';
  updated.system.eveSettingsPath = ui.eveSettingsPathInput?.value.trim() ?? '';
  updated.system.autoUpdate = Boolean(ui.autoUpdateInput?.checked);
  updated.system.autoLaunchEve = Boolean(ui.autoLaunchInput?.checked);
  updated.system.autoSearchChars = Boolean(ui.autoSearchCharsInput?.checked);

  const rawTryZip = Number(ui.tryZipInput?.value);
  updated.system.countTryLoadZip =
    Number.isInteger(rawTryZip) && rawTryZip >= 0
      ? rawTryZip
      : DEFAULT_SETTINGS.system.countTryLoadZip;

  return updated;
}

/**
 * Отображает или скрывает строку запроса загрузки/повтора SDE.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {{ mode: 'download' | 'retry', message: string } | null} prompt - Параметры запроса.
 */
export function applySdePromptState(ui, prompt) {
  activeSdePrompt = prompt;
  if (!ui.sdePromptRow || !ui.sdePromptLabel || !ui.sdeConsentInput) return;

  if (!prompt) {
    ui.sdePromptRow.hidden = true;
    return;
  }

  ui.sdePromptLabel.textContent = prompt.message;
  ui.sdeConsentInput.checked = true;
  ui.sdePromptRow.hidden = false;
}

/**
 * Выводит текст статуса сохранения или прогресса в подвал формы.
 *
 * @param {ReturnType<import('./domElements.js').getUiElements>} ui - Элементы DOM.
 * @param {string} text - Текст сообщения.
 */
export function setStatusMessage(ui, text) {
  if (ui.settingsStatus) {
    ui.settingsStatus.textContent = text;
  }
}
