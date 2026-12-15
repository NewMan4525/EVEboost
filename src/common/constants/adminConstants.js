// ./src/common/constants/adminConstants.js

/**
 * Константы для проверки прав администратора и перезапуска с повышением привилегий.
 */
export const ADMIN_CHECK_CMD = Object.freeze({
  WIN_COMMAND: 'fltmc.exe',
  WIN_ARGS: Object.freeze([]),
  TIMEOUT_MS: 3000,
});

export const ELEVATION_CMD = Object.freeze({
  SHELL: 'powershell.exe',
  BASE_ARGS: Object.freeze([
    '-NoProfile',
    '-NonInteractive',
    '-WindowStyle',
    'Hidden',
    '-Command',
  ]),
  UAC_CANCELED_CODE: 1223,
  UAC_CANCELED_TEXT: 'canceled by the user',
});

export const LIMITED_MODE_NOTICE = Object.freeze({
  TITLE: 'eveboost — ограниченный режим',
  BODY: 'Приложение запущено без прав администратора. Часть системных функций будет недоступна.',
});
