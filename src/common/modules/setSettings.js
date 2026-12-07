// ./src/common/modules/setSettings.js
import { app } from 'electron';
import path from 'node:path';
import { SETTINGS_FILE_NAME } from '@/common/constants/appConst.js';
import { fileCreator } from '@/backEnd/file/fileCreator.js';

/**
 * Создает или перезаписывает файл настроек через модуль fileCreator.
 *
 * @param {object} settingsData - Объект с настройками для сохранения.
 * @returns {Promise<boolean>} true при успешной записи, false при ошибке.
 */
export async function setSettings(settingsData) {
    if (!settingsData || typeof settingsData !== 'object') {
        console.error('[setSettings] Передан некорректный объект настроек');
        return false;
    }

    const { name, ext } = path.parse(SETTINGS_FILE_NAME);
    const cleanExt = ext.startsWith('.') ? ext.slice(1) : ext;

    return await fileCreator(
        'file',
        app.getPath('userData'),
        name,
        cleanExt,
        settingsData,
    );
}
