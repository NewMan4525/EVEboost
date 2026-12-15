// ./src/OS/dirCreate.js
import fs from 'node:fs/promises';
import path from 'node:path';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Проверяет корректность пути директории и запрещает операции внутри asar-архива.
 *
 * @param {unknown} dirPath - Путь к директории.
 * @returns {boolean} true, если путь валиден.
 */
function isValidDirPath(dirPath) {
    if (!isNonEmptyString(dirPath)) {
        return false;
    }

    return !path.normalize(dirPath).toLowerCase().includes('.asar');
}

/**
 * Создает директорию (включая родительские), если она отсутствует.
 *
 * @param {string} dirPath - Абсолютный путь к директории.
 * @returns {Promise<boolean>} true при успехе, false при ошибке.
 */
export async function dirCreate(dirPath) {
    if (!isValidDirPath(dirPath)) {
        console.error('[OS:dirCreate] Некорректный путь директории:', dirPath);
        return false;
    }

    try {
        await fs.mkdir(dirPath, { recursive: true });
        return true;
    } catch (error) {
        console.error(
            `[OS:dirCreate] Ошибка создания директории "${dirPath}":`,
            error,
        );
        return false;
    }
}
