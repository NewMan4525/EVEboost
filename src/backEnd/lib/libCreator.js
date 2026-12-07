// ./src/backEnd/lib/libCreator.js
import { writeFile } from 'node:fs/promises';
import { getLibPath } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import {
    DEFAULT_INDEX_FILE,
    DEFAULT_RES_DIR,
    parseResFileIndex,
} from './modules/parseResFileIndex.js';
import {
    collectMatchingFiles,
    compileTokenMatchers,
    initBuckets,
} from './modules/matchIndexToBuckets.js';
import { serializeBucketsV8 } from './modules/serializeBucketsV8.js';

/**
 * Собирает и сохраняет на диск бинарный файл библиотеки ресурсов.
 *
 * @param {object} cfg Конфигурация библиотеки (outKey, format, onlyGeoExts, extraRegexRule).
 * @param {Map<string, string[]>} tokenToKeys Карта поисковых токенов и целевых ключей.
 * @param {Array<object>} parsedIndex Массив записей из parseResFileIndex.
 * @returns {Promise<boolean>} true при успешной записи файла, false при ошибке.
 */
export async function buildLibraryFileAsync(cfg, tokenToKeys, parsedIndex) {
    if (!(tokenToKeys instanceof Map) || !Array.isArray(parsedIndex)) {
        console.error(
            '[libCreator]',
            'Переданы некорректные аргументы в buildLibraryFileAsync.',
        );
        return false;
    }

    const outPath = getLibPath(cfg.outKey);
    if (!outPath) {
        console.error(
            '[libCreator]',
            `Не удалось определить путь для ключа "${cfg.outKey}".`,
        );
        return false;
    }

    try {
        const buckets = initBuckets(tokenToKeys, cfg.extraRegexRule);
        const matchers = compileTokenMatchers(tokenToKeys);
        collectMatchingFiles(parsedIndex, cfg, buckets, matchers);

        const serializedData = serializeBucketsV8(buckets, cfg.format);
        await writeFile(outPath, serializedData);

        logger(cfg.outKey, 'ok');
        return true;
    } catch (err) {
        logger(cfg.outKey, 'err');
        console.error(
            '[libCreator]',
            `Ошибка сборки библиотеки "${cfg.outKey}": ${err.message}`,
        );
        return false;
    }
}

export { DEFAULT_INDEX_FILE, DEFAULT_RES_DIR, parseResFileIndex };
