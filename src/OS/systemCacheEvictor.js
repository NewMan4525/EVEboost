// ./src/OS/systemCacheEvictor.js
import fs from 'node:fs';
import { buildPathsList } from '../backEnd/mainProcess/lineMaker.js';
import { elapsedMs } from '../common/helpers.js';
import { logger } from '../../scripts/logger.js';

const FILE_FLAG_NO_BUFFERING = 0x20000000;
const BYTES_IN_MB = 1048576;

const systemCache = new Map();
const globalProtectedPaths = new Set();

/**
 * Вытесняет отдельный файл из системного кэша страниц Windows путём открытия
 * с флагом FILE_FLAG_NO_BUFFERING через встроенный node:fs (без koffi).
 *
 * @param {string} filePath Абсолютный путь к файлу ресурсов.
 * @returns {number} Размер вытесненного файла в байтах или 0 при ошибке.
 */
function evictSingleFileWin32(filePath) {
    if (
        process.platform !== 'win32' ||
        typeof filePath !== 'string' ||
        !filePath
    ) {
        return 0;
    }

    let fd = null;
    try {
        fd = fs.openSync(
            filePath,
            fs.constants.O_RDONLY | FILE_FLAG_NO_BUFFERING,
        );
        const stat = fs.fstatSync(fd);
        return stat.size;
    } catch {
        return 0;
    } finally {
        if (fd !== null) {
            try {
                fs.closeSync(fd);
            } catch {
                // Игнорируем ошибку закрытия дескриптора
            }
        }
    }
}

/**
 * Очищает историю кэшированных систем и список защищённых глобальных путей.
 */
export function resetWindowHistory() {
    systemCache.clear();
    globalProtectedPaths.clear();
}

/**
 * Инициализирует набор глобальных защищённых путей (доки, постоянные эффекты).
 *
 * @param {Array<object>} globalCategories Список глобальных категорий.
 */
function ensureGlobalProtectedPaths(globalCategories) {
    if (globalCategories.length === 0 || globalProtectedPaths.size > 0) return;

    const gPaths = buildPathsList(globalCategories);
    for (let i = 0; i < gPaths.length; i++) {
        globalProtectedPaths.add(gPaths[i]);
    }
}

/**
 * Регистрирует привязку путей категорий к их словарям (dict).
 *
 * @param {Array<object>} categories Список категорий.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 */
function registerCategoryPaths(categories, pathToDicts) {
    for (const cat of categories) {
        const catPaths = buildPathsList([cat]);
        for (const p of catPaths) {
            if (!pathToDicts.has(p)) pathToDicts.set(p, new Set());
            pathToDicts.get(p).add(cat.dict);
        }
    }
}
