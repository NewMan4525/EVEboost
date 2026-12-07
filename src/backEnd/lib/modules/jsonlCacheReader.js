// ./src/backEnd/lib/modules/jsonlCacheReader.js
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, isPathInsideDir } from '@/common/helpers.js';

const ESI_DIR = path.join(ROOT_DIR, 'eve-online-static-data');
const jsonlCache = new Map();

/**
 * Очищает оперативный кэш прочитанных JSONL-файлов.
 */
export function clearSearchCache() {
    jsonlCache.clear();
}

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
 * Читает и кэширует строки JSONL-файла из директории статических данных.
 *
 * @param {string} fileName Имя файла внутри ESI_DIR.
 * @returns {string[]} Массив строк файла или пустой массив при ошибке.
 */
export function getJsonlLines(fileName) {
    if (typeof fileName !== 'string' || !fileName.trim()) return [];

    let lines = jsonlCache.get(fileName);
    if (lines) return lines;

    const fullPath = path.join(ESI_DIR, fileName);
    if (!isPathInsideDir(ESI_DIR, fullPath)) {
        console.error(
            '[jsonlCacheReader]',
            `Небезопасный путь к файлу: ${fileName}`,
        );
        return [];
    }

    try {
        if (!fs.existsSync(fullPath)) return [];
        lines = fs.readFileSync(fullPath, 'utf8').split(/\r?\n/);
        jsonlCache.set(fileName, lines);
        return lines;
    } catch (err) {
        console.error(
            '[jsonlCacheReader]',
            `Ошибка чтения "${fileName}": ${err.message}`,
        );
        return [];
    }
}
