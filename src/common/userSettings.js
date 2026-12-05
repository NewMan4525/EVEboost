// ./src/common/userSettings.js
import { app } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import { DEFAULT_SETTINGS } from './constants.js';
import { fileCreator } from '../backEnd/fileProcesses/fileCreator.js';

const SETTINGS_FILE_NAME = 'settings';
const SETTINGS_FILE_EXT = 'json';

const getSettingsDir = () => app.getPath('userData');
const getSettingsFilePath = () =>
    path.join(getSettingsDir(), `${SETTINGS_FILE_NAME}.${SETTINGS_FILE_EXT}`);

/**
 * Создает или перезаписывает файл настроек через модуль fileCreator.
 *
 * @param {object} settingsData - Объект с настройками для сохранения.
 * @returns {Promise<boolean>} true при успешной записи, false при ошибке.
 */
export async function setSettings(settingsData) {
    if (!settingsData || typeof settingsData !== 'object') {
        console.error('[userSettings] Передан некорректный объект настроек');
        return false;
    }

    return await fileCreator(
        'file',
        getSettingsDir(),
        SETTINGS_FILE_NAME,
        SETTINGS_FILE_EXT,
        settingsData,
    );
}

/**
 * Читает настройки пользователя. Если файла нет или он поврежден — создает дефолтный.
 *
 * @returns {Promise<object>} Объект актуальных настроек.
 */
export async function getUserSettings() {
    const filePath = getSettingsFilePath();

    try {
        const rawData = await fs.readFile(filePath, 'utf-8');
        const saved = JSON.parse(rawData);

        return {
            ...DEFAULT_SETTINGS,
            ...saved,
            preload: { ...DEFAULT_SETTINGS.preload, ...saved.preload },
            location: { ...DEFAULT_SETTINGS.location, ...saved.location },
            cpu: { ...DEFAULT_SETTINGS.cpu, ...saved.cpu },
            system: { ...DEFAULT_SETTINGS.system, ...saved.system },
            logging: { ...DEFAULT_SETTINGS.logging, ...saved.logging },
        };
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(
                '[userSettings] Файл настроек поврежден, восстанавливаем по умолчанию:',
                error.message,
            );
        }

        const defaultCopy = structuredClone(DEFAULT_SETTINGS);
        await setSettings(defaultCopy);
        return defaultCopy;
    }
}
