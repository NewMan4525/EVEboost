// ./src/backEnd/libProcesses/libTemplateCreator.js
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { RESOURCES, FILE_OPTIONS } from '../../common/resourceList.js';
import { MOD_DIR, getLibPath } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

/**
 * Проверяет, что целевой путь находится строго внутри базовой директории.
 *
 * @param {string} baseDir Базовая директория.
 * @param {string} targetPath Проверяемый путь к файлу.
 * @returns {boolean} true, если путь безопасен.
 */
function isPathInsideDir(baseDir, targetPath) {
    const resolvedBase = path.resolve(baseDir);
    const resolvedTarget = path.resolve(targetPath);
    return resolvedTarget.startsWith(`${resolvedBase}${path.sep}`);
}

/**
 * Создаёт один пустой файл-заготовку, если он ещё не существует.
 *
 * @param {string} key Ключ ресурса из RESOURCES.
 * @returns {Promise<boolean>} true, если файл был создан; false, если уже существовал.
 */
async function createEmptyLibFile(key) {
    const filePath = getLibPath(key);

    if (!filePath || !isPathInsideDir(MOD_DIR, filePath)) {
        throw new Error(
            `Некорректный или небезопасный путь для ключа "${key}"`,
        );
    }

    try {
        await writeFile(filePath, '', { flag: 'wx' });
        return true;
    } catch (err) {
        if (err.code === 'EEXIST') {
            return false;
        }
        throw err;
    }
}

/**
 * Инициализирует директорию библиотек и создаёт пустые файлы-заготовки
 * для всех отсутствующих ресурсов из RESOURCES.
 *
 * @returns {Promise<boolean>} true при успешной инициализации, false при ошибке.
 */
export async function initLibFiles() {
    if (!MOD_DIR || typeof RESOURCES !== 'object' || RESOURCES === null) {
        console.error(
            '[libFilesCreator]',
            'Некорректная конфигурация MOD_DIR или RESOURCES.',
        );
        return false;
    }

    try {
        await mkdir(MOD_DIR, { recursive: true });

        const keys = Object.keys(RESOURCES);
        const results = await Promise.all(
            keys.map((key) => createEmptyLibFile(key)),
        );
        const createdCount = results.filter(Boolean).length;

        if (createdCount > 0) {
            logger(
                `[libFilesCreator] Создано пустых заготовок: ${createdCount} в папке "${FILE_OPTIONS.libsFolderName}"`,
            );
        }

        return true;
    } catch (err) {
        console.error(
            '[libFilesCreator]',
            `Ошибка инициализации файлов библиотек: ${err.message}`,
        );
        return false;
    }
}
