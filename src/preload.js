// ./src/preload.js
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
    // Управление приложением
    quitApp: () => ipcRenderer.send('app:quit'),
    restartApp: () => ipcRenderer.send('app:restart'),

    // События интерфейса от Main-процесса
    onOpenSettings: (callback) => {
        if (typeof callback !== 'function') return () => {};
        const listener = () => callback();
        ipcRenderer.on('ui:open-settings', listener);
        return () => ipcRenderer.removeListener('ui:open-settings', listener);
    },
    onWindowClosing: (callback) => {
        if (typeof callback !== 'function') return () => {};
        const listener = () => callback();
        ipcRenderer.on('window:closing', listener);
        return () => ipcRenderer.removeListener('window:closing', listener);
    },
    confirmWindowClose: () => ipcRenderer.send('window:confirm-close'),

    // Работа с настройками и диалогами
    getSettings: () => ipcRenderer.invoke('settings:get'),
    saveSettings: (settings) => ipcRenderer.invoke('settings:save', settings),
    selectFolder: () => ipcRenderer.invoke('dialog:select-folder'),
});

