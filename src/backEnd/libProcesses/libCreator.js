// ./src/backEnd/libProcesses/libCreator.js
import { readFile, writeFile } from 'node:fs/promises';
import v8 from 'node:v8';
import path from 'node:path';
import { FILE_TYPES } from '../../common/resourceList.js';
import { getLibPath } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

export const DEFAULT_INDEX_FILE = 'C:\\CCP\\EVE\\tq\\resfileindex.txt';
export const DEFAULT_RES_DIR = 'C:\\CCP\\EVE\\ResFiles';

/**
 * Проверяет, что целевой путь находится строго внутри базовой директории.
 *
 * @param {string} baseDir Базовая директория.
 * @param {string} targetPath Проверяемый путь.
 * @returns {boolean} true, если путь безопасен.
 */
function isPathInsideDir(baseDir, targetPath) {
    const resolvedBase = path.resolve(baseDir);
    const resolvedTarget = path.resolve(targetPath);
    return resolvedTarget.startsWith(`${resolvedBase}${path.sep}`);
}

/**
 * Разбирает одну строку из resfileindex.txt в структурированный объект.
 *
 * @param {string} line Строка индексного файла.
 * @param {string} resDir Корневая директория ResFiles.
 * @returns {object | null} Объект записи или null, если строка пустая/некорректная.
 */
function parseIndexLine(line, resDir) {
    if (!line) return null;

    const comma1 = line.indexOf(',');
    if (comma1 === -1) return null;

    const rp = line.slice(0, comma1).toLowerCase();
    const dotIdx = rp.lastIndexOf('.');
    const ext = dotIdx !== -1 ? rp.slice(dotIdx) : '';

    const comma2 = line.indexOf(',', comma1 + 1);
    const relPath = (
        comma2 === -1 ? line.slice(comma1 + 1) : line.slice(comma1 + 1, comma2)
    ).trim();
    if (!relPath) return null;

    const fullDisk = path.join(resDir, relPath);
    if (!isPathInsideDir(resDir, fullDisk)) return null;

    const slashIdx = rp.lastIndexOf('/');
    const baseName =
        dotIdx > slashIdx
            ? rp.slice(slashIdx + 1, dotIdx)
            : rp.slice(slashIdx + 1);

    return {
        rp,
        baseName,
        isGeo: FILE_TYPES.geometry.has(ext),
        isHangarMedia: FILE_TYPES.hangarMedia.has(ext),
        fullDisk,
    };
}

/**
 * Читает и парсит индексный файл ресурсов EVE Online.
 *
 * @param {string} [indexFile=DEFAULT_INDEX_FILE] Путь к resfileindex.txt.
 * @param {string} [resDir=DEFAULT_RES_DIR] Путь к папке ResFiles.
 * @returns {Promise<Array<object> | null>} Массив записей индекса или null при ошибке.
 */
export async function parseResFileIndex(
    indexFile = DEFAULT_INDEX_FILE,
    resDir = DEFAULT_RES_DIR,
) {
    if (
        typeof indexFile !== 'string' ||
        !indexFile ||
        typeof resDir !== 'string' ||
        !resDir
    ) {
        console.error(
            '[libCreator]',
            'Переданы некорректные пути к индексу или папке ResFiles.',
        );
        return null;
    }

    try {
        const rawContent = await readFile(indexFile, 'utf8');
        const lines = rawContent.split(/\r?\n/);
        const entries = [];

        for (let i = 0; i < lines.length; i++) {
            const parsed = parseIndexLine(lines[i], resDir);
            if (parsed) entries.push(parsed);
        }

        return entries;
    } catch (err) {
        console.error(
            '[libCreator]',
            `Ошибка чтения индексного файла: ${err.message}`,
        );
        return null;
    }
}

/**
 * Инициализирует карту корзин (Set путей) для всех целевых ключей.
 *
 * @param {Map<string, string[]>} tokenToKeys Карта токенов и ключей.
 * @param {object} [extraRegexRule] Дополнительное regex-правило.
 * @returns {Map<string, Set<string>>} Инициализированные корзины.
 */
function initBuckets(tokenToKeys, extraRegexRule) {
    const buckets = new Map();

    for (const keys of tokenToKeys.values()) {
        for (const key of keys) {
            if (!buckets.has(key)) buckets.set(key, new Set());
        }
    }

    if (extraRegexRule && !buckets.has(extraRegexRule.key)) {
        buckets.set(extraRegexRule.key, new Set());
    }

    return buckets;
}

/**
 * Разделяет токены на точные пути и подстроки, формируя быстрый RegExp.
 *
 * @param {Map<string, string[]>} tokenToKeys Карта токенов и ключей.
 * @returns {{ exactPathTokens: Map<string, string[]>, substringTokens: Array<[string, string[]]>, fastMatchRx: RegExp | null }}
 */
function compileTokenMatchers(tokenToKeys) {
    const exactPathTokens = new Map();
    const substringTokens = [];

    for (const [token, keys] of tokenToKeys) {
        if (!token || typeof token !== 'string') continue;

        if (token.includes('/')) {
            exactPathTokens.set(token, keys);
        } else {
            substringTokens.push([token, keys]);
        }
    }

    substringTokens.sort((a, b) => b[0].length - a[0].length);
    const escapedTokens = substringTokens.map(([t]) =>
        t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    const fastMatchRx =
        escapedTokens.length > 0 ? new RegExp(escapedTokens.join('|')) : null;

    return { exactPathTokens, substringTokens, fastMatchRx };
}

/**
 * Распределяет записи индекса по соответствующим корзинам согласно правилам.
 *
 * @param {Array<object>} parsedIndex Разобранные записи индекса.
 * @param {object} cfg Конфигурация сборки библиотеки.
 * @param {Map<string, Set<string>>} buckets Корзины путей.
 * @param {object} matchers Скомпилированные матчеры токенов.
 */
function collectMatchingFiles(parsedIndex, cfg, buckets, matchers) {
    const { exactPathTokens, substringTokens, fastMatchRx } = matchers;

    for (let i = 0; i < parsedIndex.length; i++) {
        const entry = parsedIndex[i];

        if (cfg.onlyGeoExts && !entry.isGeo) {
            if (!(cfg.extraRegexRule && entry.isHangarMedia)) continue;
        }

        const { rp, fullDisk } = entry;
        const exactKeys = exactPathTokens.get(rp);

        if (exactKeys) {
            for (let k = 0; k < exactKeys.length; k++) {
                buckets.get(exactKeys[k]).add(fullDisk);
            }
        }

        if (fastMatchRx && fastMatchRx.test(rp)) {
            for (let j = 0; j < substringTokens.length; j++) {
                const [token, targetKeys] = substringTokens[j];
                if (rp.includes(token)) {
                    for (let k = 0; k < targetKeys.length; k++) {
                        buckets.get(targetKeys[k]).add(fullDisk);
                    }
                    if (targetKeys.length === 1 && !cfg.extraRegexRule) break;
                }
            }
        }

        if (cfg.extraRegexRule?.rx.test(rp)) {
            buckets.get(cfg.extraRegexRule.key).add(fullDisk);
        }
    }
}

/**
 * Сериализует собранные корзины в бинарный формат V8.
 *
 * @param {Map<string, Set<string>>} buckets Корзины путей.
 * @param {string} format Формат сериализации ('flatList' или карта).
 * @returns {Buffer} Сериализованный буфер V8.
 */
function serializeBuckets(buckets, format) {
    if (format === 'flatList') {
        const flatSet = new Set();
        for (const fileSet of buckets.values()) {
            for (const f of fileSet) flatSet.add(f);
        }
        return v8.serialize(flatSet);
    }

    const cleanMap = new Map();
    for (const [key, fileSet] of buckets) {
        if (fileSet.size > 0) cleanMap.set(key, [...fileSet]);
    }
    return v8.serialize(cleanMap);
}

/**
 * Собирает и сохраняет на диск бинарный файл библиотеки ресурсов.
 *
 * @param {object} cfg Конфигурация библиотеки (outKey, format, onlyGeoExts, extraRegexRule).
 * @param {Map<string, string[]>} tokenToKeys Карта поисковых токенов и целевых ключей.
 * @param {Array<object>} parsedIndex Массив записей из parseResFileIndex.
 * @returns {Promise<boolean>} true при успешной записи файла, false при ошибке.
 */
export async function buildLibraryFileAsync(cfg, tokenToKeys, parsedIndex) {
    if (
        !cfg?.outKey ||
        !(tokenToKeys instanceof Map) ||
        !Array.isArray(parsedIndex)
    ) {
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

        const serializedData = serializeBuckets(buckets, cfg.format);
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
