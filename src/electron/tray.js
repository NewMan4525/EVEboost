// ./src/electron/tray.js
import { Tray, app } from 'electron';
import { APP_CONFIG } from '@/common/constants/appConstants.js';
import {
    buildTrayIcon,
    buildTrayContextMenu,
} from '@/electron/modules/trayBuilder.js';
import { toggleMainWindow } from '@/electron/window.js';

/** @type {Tray | null} */
let trayInstance = null;

/**
 * Инициализирует иконку в системном трее и вешает обработчики кликов.
 */
export function initTray() {
    try {
        if (trayInstance) return;

        const icon = buildTrayIcon();
        trayInstance = new Tray(icon);
        trayInstance.setToolTip(APP_CONFIG.TRAY_TOOLTIP);

        const contextMenu = buildTrayContextMenu({
            onQuit: () => app.quit(),
        });

        trayInstance.setContextMenu(contextMenu);

        // Левый клик по иконке трея открывает или закрывает окно
        trayInstance.on('click', () => {
            toggleMainWindow();
        });
    } catch (error) {
        console.error('[Tray] Ошибка инициализации трея:', error);
    }
}

/**
 * Уничтожает иконку трея при завершении работы приложения.
 */
export function destroyTray() {
    if (trayInstance && !trayInstance.isDestroyed()) {
        trayInstance.destroy();
        trayInstance = null;
    }
}

