// ./src/OS/tray.js
import path from 'node:path';
import { app, Tray, Menu, nativeImage } from 'electron';
import appIconPath from '../assets/icon.ico';
import { APP_NAME } from '../common/constants.js';
import { createMainWindow } from './window.js';

let tray = null;

/**
 * Инициализирует иконку и контекстное меню приложения в системном трее.
 *
 * @returns {Tray|null} Экземпляр Tray или null при ошибке.
 */
export function initTray() {
    if (tray && !tray.isDestroyed()) {
        return tray;
    }

    try {
        const resolvedIconPath = path.resolve(__dirname, appIconPath);
        const icon = nativeImage.createFromPath(resolvedIconPath);

        if (icon.isEmpty()) {
            console.error(
                `[tray] Не удалось загрузить иконку трея по пути: ${resolvedIconPath}`,
            );
        }

        tray = new Tray(icon);
        tray.setToolTip(APP_NAME);

        tray.on('click', () => {
            createMainWindow(false);
        });

        const contextMenu = Menu.buildFromTemplate([
            {
                label: 'Открыть меню настроек',
                click: () => createMainWindow(true),
            },
            { type: 'separator' },
            {
                label: 'Завершить работу программы',
                click: () => app.quit(),
            },
        ]);

        tray.setContextMenu(contextMenu);
        return tray;
    } catch (error) {
        console.error('[tray] Ошибка инициализации трея:', error.message);
        tray = null;
        return null;
    }
}
