// ./src/backEnd/lib/libBuildManager.js
import { mkdir } from 'node:fs/promises';
import { RESOURCES } from '@/common/constants/libSets.js';
import { MOD_DIR } from '@/common/helpers.js';
import { fileExistChecker } from '@/backEnd/file/fileExistChecker.js';
import { logger } from '@scripts/logger.js';
import { loadEsiDatabase, collectTokensForConfig } from './esiSearcher.js';
import {
    DEFAULT_INDEX_FILE,
    parseResFileIndex,
    buildLibraryFileAsync,
} from './libCreator.js';
import { filterPendingConfigs } from './modules/filterPendingConfigs.js';

/**
 * Записывает статус ошибки в логгер для всех отложенных конфигураций.
 *
 * @param {Array<object>} configs Список конфигураций ресурсов.
 */
function logConfigsError(configs) {
    for (const cfg of configs) {
        logger(cfg.outKey, 'err');
    }
}

/**
 * Запускает сборку всех отсутствующих или пустых файлов библиотек ресурсов.
 *
 * @param {string} [indexFile=DEFAULT_INDEX_FILE] Путь к resfileindex.txt.
 * @returns {Promise<boolean>} true, если все библиотеки успешно собраны или уже актуальны; false при ошибке.
 */
export async function buildAllLibraries(indexFile = DEFAULT_INDEX_FILE) {
    if (!MOD_DIR || typeof RESOURCES !== 'object' || RESOURCES === null) {
        console.error(
            '[libBuildManager]',
            'Некорректная конфигурация MOD_DIR или RESOURCES.',
        );
        return false;
    }

    try {
        await mkdir(MOD_DIR, { recursive: true });

        const allConfigs = Object.values(RESOURCES);
        const pendingConfigs = await filterPendingConfigs(allConfigs);

        if (pendingConfigs.length === 0) return true;

        if (!(await fileExistChecker(indexFile))) {
            logConfigsError(pendingConfigs);
            console.error(
                '[libBuildManager]',
                `Индексный файл не найден: ${indexFile}`,
            );
            return false;
        }

        const [db, parsedIndex] = await Promise.all([
            loadEsiDatabase(),
            parseResFileIndex(indexFile),
        ]);

        if (!db || !parsedIndex) {
            logConfigsError(pendingConfigs);
            console.error(
                '[libBuildManager]',
                'Не удалось загрузить базу ESI или индекс ресурсов.',
            );
            return false;
        }

        const writeTasks = pendingConfigs.map((cfg) => {
            const tokenMap = collectTokensForConfig(cfg, db);
            return buildLibraryFileAsync(cfg, tokenMap, parsedIndex);
        });

        const results = await Promise.all(writeTasks);
        return results.every(Boolean);
    } catch (err) {
        console.error(
            '[libBuildManager]',
            `Критическая ошибка при сборке библиотек: ${err.message}`,
        );
        return false;
    }
}
