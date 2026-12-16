// ./src/common/constants/appConstants.js

/**
 * Общие константы приложения и системного трея.
 */
export const APP_CONFIG = Object.freeze({
  NAME: 'eveboost',
  TRAY_TOOLTIP: 'eveboost — фоновый режим',
});

export const WORKSPACE_FILES = Object.freeze({
  APP_STATE: 'appState.json',
  PIDS_LIST: 'pidsList.json',
  SETTINGS: 'settings.json',
  TOKENS: 'tokens.json',
});

export const TRAY_LABELS = Object.freeze({
  QUIT_APP: 'Завершить работу',
});

export const WINDOW_CONFIG = Object.freeze({
  WIDTH: 900,
  HEIGHT: 650,
  SHOW_ON_CREATE: false,
});
export const EVE_SETTINGS_PATHS = Object.freeze({
  LOCAL_APP_SUBDIRS: Object.freeze(['CCP', 'EVE']),
  TRANQUILITY_SUFFIX: '_tranquility',
  PROFILE_DIR_PREFIX: 'settings_',
  CORE_CHAR_FILE_REGEX: /^core_char_(\d+)\.dat$/i,
});
