// ./src/OS/systemCacheEvictor.js
import { buildPathsList } from '@/backEnd/main/lineMaker.js';
import { BYTES_IN_MB } from '@/common/constants/system.js';
import { elapsedMs } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import { evictSingleFileWin32 } from './modules/evictSingleFileWin32.js';
import { registerCategoryPaths } from './modules/registerCategoryPaths.js';

const systemCache = new Map();
const globalProtectedPaths = new Set();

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
 * Вытесняет из системного кэша Windows файлы ресурсов, не относящиеся
 * к текущей системе и глобальному защищённому списку.
 *
 * @param {string} systemName Название текущей звёздной системы.
 * @param {Array<object>} systemCategories Категории ресурсов текущей системы.
 * @param {Array<object>} [globalCategories=[]] Глобальные защищённые категории.
 * @returns {boolean} true при успешной обработке.
 */
export function evictSystemCache(
    systemName,
    systemCategories,
    globalCategories = [],
) {
    if (!systemName || !Array.isArray(systemCategories)) {
        return false;
    }

    const t0 = performance.now();
    ensureGlobalProtectedPaths(globalCategories);

    const pathToDicts = new Map();
    registerCategoryPaths(systemCategories, pathToDicts);

    const activePaths = new Set(pathToDicts.keys());
    let evictedBytes = 0;

    for (const [cachedSystem, cachedPaths] of systemCache.entries()) {
        if (cachedSystem === systemName) continue;

        for (const filePath of cachedPaths) {
            if (
                activePaths.has(filePath) ||
                globalProtectedPaths.has(filePath)
            ) {
                continue;
            }
            evictedBytes += evictSingleFileWin32(filePath);
        }
        systemCache.delete(cachedSystem);
    }

    systemCache.set(systemName, activePaths);

    const evictedMb = Math.round(evictedBytes / BYTES_IN_MB);
    logger('evictCache', `${evictedMb}mb [${elapsedMs(t0, 0)}ms]`);
    return true;
}
