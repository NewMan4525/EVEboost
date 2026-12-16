// ./src/preload.js
import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';

contextBridge.exposeInMainWorld('electronAPI', {
  quitApp: () => ipcRenderer.invoke(IPC_CHANNELS.APP_QUIT),
  getAdminStatus: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_ADMIN_STATUS),
  getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),
  saveSettings: (settings) =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings),
  selectEvePath: () =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SELECT_EVE_PATH),
  selectEveSettingsPath: () =>
    ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SELECT_EVE_SETTINGS_PATH),
  scanEveCharacters: (customPath) =>
    ipcRenderer.invoke(IPC_CHANNELS.SSO_SCAN_CHARACTERS, customPath),
  startSsoAuth: (characters) =>
    ipcRenderer.invoke(IPC_CHANNELS.SSO_START_AUTH, characters),
  getSdePrompt: () => ipcRenderer.invoke(IPC_CHANNELS.SDE_GET_PROMPT),
  submitSdeDecision: (decision) =>
    ipcRenderer.invoke(IPC_CHANNELS.SDE_SUBMIT_DECISION, decision),
  onSdeStatusUpdate: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(IPC_CHANNELS.SDE_STATUS_UPDATE, listener);
    return () =>
      ipcRenderer.removeListener(IPC_CHANNELS.SDE_STATUS_UPDATE, listener);
  },
  getSsoPrompt: () => ipcRenderer.invoke(IPC_CHANNELS.SSO_GET_PROMPT),
  submitSsoDecision: (decision) =>
    ipcRenderer.invoke(IPC_CHANNELS.SSO_SUBMIT_DECISION, decision),
  onSsoStatusUpdate: (callback) => {
    const listener = (_event, payload) => callback(payload);
    ipcRenderer.on(IPC_CHANNELS.SSO_STATUS_UPDATE, listener);
    return () =>
      ipcRenderer.removeListener(IPC_CHANNELS.SSO_STATUS_UPDATE, listener);
  },
});
