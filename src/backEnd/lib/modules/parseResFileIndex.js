// ./src/backEnd/lib/modules/parseResFileIndex.js
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { FILE_TYPES } from '@/common/constants/libSets.js';
import { isPathInsideDir } from '@/common/helpers.js';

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
            '[parseResFileIndex]',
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
            '[parseResFileIndex]',
            `Ошибка чтения индексного файла: ${err.message}`,
        );
        return null;
    }
}
