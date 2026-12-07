// ./src/OS/modules/buildTrayMenu.js
import { app, Menu } from 'electron';
import { createMainWindow } from '../window.js';

/**
 * Создаёт контекстное меню для иконки приложения в системном трее.
 *
 * @returns {Electron.Menu} Экземпляр контекстного меню.
 */
export function buildTrayMenu() {
    return Menu.buildFromTemplate([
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
}
