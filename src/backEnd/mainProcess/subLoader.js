// ./src/backEnd/mainProcess/subLoader.js
import { loadFilesToRam } from './textureRunner.js';
import {
    updateSystemWindow,
    resetWindowHistory,
} from '../../OS/systemCacheEvictor.js';
import { elapsedMs } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

const CACHE_TTL_MS = 90 * 60 * 1000;
const BYTES_IN_MB = 1048576;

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
 * Разделяет список необходимых путей на уже находящиеся в RAM и требующие загрузки.
 *
 * @param {string[]} allNeededPaths Все пути текущего окна систем.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 * @returns {{ newPaths: string[], haveDicts: Set<string>, haveBytes: number, haveCount: number }}
 */
function partitionCachedPaths(allNeededPaths, pathToDicts) {
    const newPaths = [];
    const haveDicts = new Set();
    let haveBytes = 0;
    let haveCount = 0;

    for (let i = 0; i < allNeededPaths.length; i++) {
        const filePath = allNeededPaths[i];
        const cachedSize = warmedPaths.get(filePath);

        if (cachedSize !== undefined) {
            haveCount++;
            haveBytes += cachedSize;
            const dicts = pathToDicts.get(filePath);
            if (dicts) {
                for (const d of dicts) haveDicts.add(d);
            }
        } else {
            newPaths.push(filePath);
        }
    }

    return { newPaths, haveDicts, haveBytes, haveCount };
}
/**
 * Собирает названия словарей для путей, которые были успешно загружены в RAM.
 *
 * @param {string[]} loadedCandidates Список путей, отправленных на загрузку.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 * @returns {Set<string>} Набор имён загруженных словарей.
 */
function collectLoadedDicts(loadedCandidates, pathToDicts) {
    const newDicts = new Set();

    for (let i = 0; i < loadedCandidates.length; i++) {
        const filePath = loadedCandidates[i];
        if (warmedPaths.has(filePath)) {
            const dicts = pathToDicts.get(filePath);
            if (dicts) {
                for (const d of dicts) newDicts.add(d);
            }
        }
    }

    return newDicts;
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
            partitionCachedPaths(allNeededPaths, pathToDicts);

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

        const newDicts = collectLoadedDicts(newPaths, pathToDicts);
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
