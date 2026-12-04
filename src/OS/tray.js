import { app, Tray, Menu, nativeImage } from 'electron';
import path from 'path';
import appIconPath from '../assets/icon.ico';
import { createMainWindow } from './window.js';

let tray = null;

export const initTray = () => {
    if (tray) return tray;

    const icon = nativeImage.createFromPath(
        path.resolve(__dirname, appIconPath),
    );
    tray = new Tray(icon);
    tray.setToolTip('EVEboost');

    // Левый клик по иконке -> открыть главное окно
    tray.on('click', () => {
        createMainWindow(false);
    });

    // Правый клик по иконке -> контекстное меню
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
};
