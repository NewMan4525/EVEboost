import { app } from 'electron';
import fs from 'fs';
import path from 'path';
import { DEFAULT_SETTINGS } from './constants.js';

const getSettingsPath = () =>
    path.join(app.getPath('userData'), 'settings.json');

export const getUserSettings = () => {
    const filePath = getSettingsPath();
    if (!fs.existsSync(filePath)) {
        fs.writeFileSync(
            filePath,
            JSON.stringify(DEFAULT_SETTINGS, null, 2),
            'utf-8',
        );
        return structuredClone(DEFAULT_SETTINGS);
    }
    try {
        const saved = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
        return {
            ...DEFAULT_SETTINGS,
            ...saved,
            preload: { ...DEFAULT_SETTINGS.preload, ...saved.preload },
            location: { ...DEFAULT_SETTINGS.location, ...saved.location },
            cpu: { ...DEFAULT_SETTINGS.cpu, ...saved.cpu },
            system: { ...DEFAULT_SETTINGS.system, ...saved.system },
            logging: { ...DEFAULT_SETTINGS.logging, ...saved.logging },
        };
    } catch {
        return structuredClone(DEFAULT_SETTINGS);
    }
};

export const saveUserSettings = (newSettings) => {
    const filePath = getSettingsPath();
    fs.writeFileSync(filePath, JSON.stringify(newSettings, null, 2), 'utf-8');
    return newSettings;
};
