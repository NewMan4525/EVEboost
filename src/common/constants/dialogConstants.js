// ./src/common/constants/dialogConstants.js

/**
 * Конфигурации системных диалогов выбора файлов и директорий Electron.
 */
export const FILE_DIALOG_CONFIG = Object.freeze({
  SELECT_EVE_PATH: Object.freeze({
    title: 'Выберите папку или лаунчер EVE Online',
    properties: Object.freeze(['openFile', 'openDirectory']),
    filters: Object.freeze([
      Object.freeze({
        name: 'Исполняемые файлы',
        extensions: Object.freeze(['exe']),
      }),
    ]),
  }),
  SELECT_EVE_SETTINGS_PATH: Object.freeze({
    title: 'Выберите папку настроек пользователя EVE Online',
    properties: Object.freeze(['openDirectory']),
  }),
});
