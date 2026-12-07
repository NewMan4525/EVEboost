// ./src/backEnd/main/subLoader.js
import { BYTES_IN_MB } from '@/common/constants/system.js';
import { elapsedMs } from '@/common/helpers.js';
import {
    resetWindowHistory,
    updateSystemWindow,
} from '@/OS/systemCacheEvictor.js';
import { logger } from '@scripts/logger.js';
import {
    collectLoadedDicts,
    partitionCachedPaths,
} from './modules/warmedPathsAnalyzer.js';
import { loadFilesToRam } from './textureRunner.js';

const CACHE_TTL_MS = 90 * 60 * 1000;

let currentController = null;
const warmedPaths = new Map();
let cacheCreatedAt = Date.now();

/**
 * Сбрасывает кэш прогретых путей и историю окон систем при истечении TTL.
 */
function checkCacheTtl() {
    if (Date.now() - cacheCreatedAt > CACHE_TTL_MS) {
        warmedPaths.clear();
        resetWindowHistory();
        cacheCreatedAt = Date.now();
    }
}

/**
 * Принудительно отменяет активную задачу фоновой подгрузки ассетов
 * и очищает состояние кэша при остановке буста.
 *
 * @param {boolean} [clearHistory=false] Очистить ли также историю прогретых путей.
 */
export function abortSystemWindowSync(clearHistory = false) {
    if (currentController) {
        currentController.abort();
        currentController = null;
    }
    if (clearHistory) {
        warmedPaths.clear();
        resetWindowHistory();
        cacheCreatedAt = Date.now();
    }
}

/**
 * Синхронизирует окно ресурсов в оперативной памяти: вытесняет покинутые системы,
 * учитывает уже прогретые файлы и догружает недостающие ассеты.
 *
 * @param {Map<string, Array<object>>} systemBuckets Карта категорий ресурсов по системам.
 * @param {Array<object>} [globalCategories=[]] Список глобальных категорий.
 * @returns {Promise<boolean>} true при успешной синхронизации или отмене, false при ошибке.
 */
export async function syncSystemWindow(systemBuckets, globalCategories = []) {
    if (!(systemBuckets instanceof Map)) {
        console.error(
            '[subLoader]',
            'Передан некорректный объект systemBuckets.',
        );
        return false;
    }

    if (currentController) {
        currentController.abort();
    }

    checkCacheTtl();

    const controller = new AbortController();
    currentController = controller;

    try {
        const { allNeededPaths, pathToDicts } = updateSystemWindow(
            systemBuckets,
            globalCategories,
            warmedPaths,
        );

        const { newPaths, haveDicts, haveBytes, haveCount } =
            partitionCachedPaths(allNeededPaths, pathToDicts, warmedPaths);

        const haveVolMb = Math.round(haveBytes / BYTES_IN_MB);
        const haveListStr = [...haveDicts].join(', ') || 'none';
        logger(
            'haveAssetsInRAM',
            `${haveListStr} [${haveVolMb}mb],${haveCount}`,
        );

        if (newPaths.length === 0) {
            logger('newAssetsHasIn', 'none [0mb] 0 [0ms]');
            return true;
        }

        const startTime = performance.now();
        const { totalBytes, loadedCount } = await loadFilesToRam(newPaths, {
            signal: controller.signal,
            warmedMap: warmedPaths,
        });

        const newDicts = collectLoadedDicts(newPaths, pathToDicts, warmedPaths);
        const newVolMb = Math.round(totalBytes / BYTES_IN_MB);
        const newListStr = [...newDicts].join(', ') || 'none';
        logger(
            'newAssetsHasIn',
            `${newListStr} [${newVolMb}mb] ${loadedCount} [${elapsedMs(startTime, 0)}ms]`,
        );

        return true;
    } catch (err) {
        if (err.name !== 'AbortError') {
            console.error(
                '[subLoader]',
                `Ошибка синхронизации окна ресурсов: ${err.message}`,
            );
            return false;
        }
        return true;
    } finally {
        if (currentController === controller) {
            currentController = null;
        }
    }
}
