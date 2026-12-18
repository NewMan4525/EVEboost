// ./src/common/constants/uiConstants.js

/**
 * Идентификаторы DOM-элементов главного окна.
 */
export const UI_ELEMENT_IDS = Object.freeze({
  QUIT_BTN: 'btn-quit',
  SETTINGS_FORM: 'settings-form',
  ADMIN_BADGE: 'admin-badge',
  EVE_PATH_INPUT: 'input-eve-path',
  EVE_SETTINGS_PATH_INPUT: 'input-eve-settings-path',
  AUTO_UPDATE_INPUT: 'input-auto-update',
  AUTO_LAUNCH_INPUT: 'input-auto-launch',
  AUTO_SEARCH_CHARS_INPUT: 'input-auto-search-chars',
  TRY_ZIP_INPUT: 'input-try-zip',
  BROWSE_EVE_BTN: 'btn-browse-eve',
  BROWSE_EVE_SETTINGS_BTN: 'btn-browse-eve-settings',
  SETTINGS_STATUS: 'settings-status',
  SDE_PROMPT_ROW: 'sde-prompt-row',
  SDE_CONSENT_INPUT: 'input-sde-consent',
  SDE_PROMPT_LABEL: 'sde-prompt-label',
  SSO_SECTION: 'sso-section',
  SSO_MESSAGE: 'sso-message',
  SSO_FOUND_CONTROLS: 'sso-found-controls',
  SSO_NOT_FOUND_CONTROLS: 'sso-not-found-controls',
  SSO_AUTHORIZE_BTN: 'btn-sso-authorize',
  SSO_SCAN_BTN: 'btn-sso-scan',
});

/**
 * CSS-классы состояний интерфейса.
 */
export const UI_CSS_CLASSES = Object.freeze({
  BADGE_ADMIN: 'status-badge--admin',
  BADGE_LIMITED: 'status-badge--limited',
});

/**
 * Статусы результатов сканирования персонажей EVE Online.
 */
export const SSO_DISCOVERY_STATUS = Object.freeze({
  NEW_FOUND: 'new_found',
  NOT_FOUND: 'not_found',
});

/**
 * Текстовые сообщения и шаблоны интерфейса.
 */
export const UI_TEXT = Object.freeze({
  ADMIN_BADGE_PREFIX: 'admin: ',
  SETTINGS_SAVED: 'Настройки сохранены',
  SETTINGS_SAVE_FAILED: 'не удалось сохранить',
  ERROR_PREFIX: 'Ошибка: ',
  SSO_OPENING_BROWSER: 'Открываем браузер для авторизации через EVE SSO...',
  SSO_FOUND_PREFIX: 'Найдены неавторизованные персонажи - ',
  SSO_NOT_FOUND_PREFIX: 'Персонажей не найдено',
  SSO_NOT_FOUND_SUFFIX: ', укажите адрес с папкой настроек',
  SSO_SEARCHING: 'Поиск персонажей EVE Online...',
  SSO_IPC_UNAVAILABLE: 'IPC метод scanEveCharacters недоступен в preload',
  SSO_SEARCH_ERROR_PREFIX: 'Ошибка поиска: ',
  SSO_UNKNOWN_ERROR: 'неизвестный сбой',
  SSO_SEARCH_FALLBACK_ERROR: 'сбой поиска',
});
