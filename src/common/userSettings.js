// ./src/common/userSettings.js
import { app } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import { SETTINGS_FILE_NAME } from '@/common/constants/appConst.js';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { setSettings } from './modules/setSettings.js';

const getSettingsFilePath = () =>
    path.join(app.getPath('userData'), SETTINGS_FILE_NAME);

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
