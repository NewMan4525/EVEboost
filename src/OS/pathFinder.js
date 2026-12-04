import path from 'node:path';
import { app } from 'electron';

/**
 * Возвращает полный путь к папке userData или к конкретному файлу/подпапке внутри нее.
 *
 * @param {string} [targetFile=''] - Относительный путь к файлу или папке внутри userData.
 * @returns {string}
 */
export const getPathToData = (targetFile = '') => {
    const baseDir = app.getPath('userData');
    return targetFile ? path.join(baseDir, targetFile) : baseDir;
};
