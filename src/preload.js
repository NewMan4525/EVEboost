// ./src/preload.js
import { contextBridge, ipcRenderer } from 'electron';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';

contextBridge.exposeInMainWorld('electronAPI', {
    /**
     * Полностью завершает работу приложения (включая фоновые процессы).
     */
    quitApp: () => ipcRenderer.invoke(IPC_CHANNELS.APP_QUIT),

    /**
     * Запрашивает текущий статус прав администратора у главного процесса.
     * @returns {Promise<{ ok: boolean, data?: { isAdmin: boolean }, error?: string }>}
     */
    getAdminStatus: () => ipcRenderer.invoke(IPC_CHANNELS.APP_GET_ADMIN_STATUS),

    /**
     * Запрашивает текущие настройки приложения.
     * @returns {Promise<{ ok: boolean, data?: Record<string, any>, error?: string }>}
     */
    getSettings: () => ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_GET),

    /**
     * Сохраняет изменённые настройки приложения.
     * @param {Record<string, any>} settings
     * @returns {Promise<{ ok: boolean, data?: Record<string, any>, error?: string }>}
     */
    saveSettings: (settings) =>
        ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SAVE, settings),

    /**
     * Открывает системный диалог выбора пути к лаунчеру/папке EVE Online.
     * @returns {Promise<{ ok: boolean, data?: string | null, error?: string }>}
     */
    selectEvePath: () =>
        ipcRenderer.invoke(IPC_CHANNELS.SETTINGS_SELECT_EVE_PATH),
});

