// ./src/common/constants/ipcConstants.js
export const IPC_CHANNELS = Object.freeze({
  APP_QUIT: 'app:quit',
  APP_GET_ADMIN_STATUS: 'app:get-admin-status',
  SETTINGS_GET: 'settings:get',
  SETTINGS_SAVE: 'settings:save',
  SETTINGS_SELECT_EVE_PATH: 'settings:select-eve-path',
  SETTINGS_SELECT_EVE_SETTINGS_PATH: 'settings:select-eve-settings-path',
  SDE_GET_PROMPT: 'sde:get-prompt',
  SDE_SUBMIT_DECISION: 'sde:submit-decision',
  SDE_STATUS_UPDATE: 'sde:status-update',
  SSO_SCAN_CHARACTERS: 'sso:scan-characters',
  SSO_START_AUTH: 'sso:start-auth',
  SSO_GET_PROMPT: 'sso:get-prompt',
  SSO_SUBMIT_DECISION: 'sso:submit-decision',
  SSO_STATUS_UPDATE: 'sso:status-update',
});
