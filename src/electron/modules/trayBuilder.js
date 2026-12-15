// ./src/electron/modules/trayBuilder.js
import path from 'node:path';
import { app, Menu, nativeImage } from 'electron';
import { TRAY_LABELS } from '@/common/constants/appConstants.js';
import trayIconAsset from '@/assets/icon.ico';

/**
 * Создает объект иконки для системного трея.
 * Работает как в dev-режиме (.webpack/main), так и внутри app.asar.
 * @returns {import('electron').NativeImage}
 */
export function buildTrayIcon() {
    const cleanAssetName = path.basename(trayIconAsset);
    const iconPath = path.join(
        app.getAppPath(),
        '.webpack',
        'main',
        cleanAssetName,
    );
    return nativeImage.createFromPath(iconPath);
}

/**
 * Формирует контекстное меню для правого клика по трею.
 * @param {{ onQuit: () => void }} handlers
 * @returns {Menu}
 */
export function buildTrayContextMenu({ onQuit }) {
    return Menu.buildFromTemplate([
        {
            label: TRAY_LABELS.QUIT_APP,
            click: onQuit,
        },
    ]);
}

