// ./src/electron/modules/windowFactory.js
import { app, BrowserWindow } from 'electron';
import { WINDOW_CONFIG } from '@/common/constants/appConstants.js';

/**
 * Создает и настраивает экземпляр главного окна приложения.
 * @returns {BrowserWindow}
 */
export function createMainWindow() {
  const win = new BrowserWindow({
    width: WINDOW_CONFIG.WIDTH,
    height: WINDOW_CONFIG.HEIGHT,
    show: WINDOW_CONFIG.SHOW_ON_CREATE,
    autoHideMenuBar: true,
    webPreferences: {
      preload: MAIN_WINDOW_PRELOAD_WEBPACK_ENTRY,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: app.isPackaged,
    },
  });

  win.loadURL(MAIN_WINDOW_WEBPACK_ENTRY);
  return win;
}
