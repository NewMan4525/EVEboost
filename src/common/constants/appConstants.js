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
});

export const TRAY_LABELS = Object.freeze({
    QUIT_APP: 'Завершить работу',
});

export const WINDOW_CONFIG = Object.freeze({
    WIDTH: 900,
    HEIGHT: 650,
    SHOW_ON_CREATE: false,
});

