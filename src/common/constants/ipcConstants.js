// ./src/common/constants/ipcConstants.js

/**
 * Каналы IPC для взаимодействия между главным процессом и рендерером.
 */
export const IPC_CHANNELS = Object.freeze({
  APP_QUIT: 'app:quit',
  APP_GET_ADMIN_STATUS: 'app:get-admin-status',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
  SETTINGS_SELECT_EVE_PATH: 'settings:select-eve-path',
  SDE_GET_PROMPT: 'sde:get-prompt',
  SDE_SUBMIT_DECISION: 'sde:submit-decision',
  SDE_STATUS_UPDATE: 'sde:status-update',
});
