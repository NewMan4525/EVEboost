// ./src/backEnd/libProcesses/esiSearcher.js
import fs from 'node:fs';
import path from 'node:path';
import { ROOT_DIR, addToArrayMap } from '../../common/helpers.js';

const ESI_DIR = path.join(ROOT_DIR, 'eve-online-static-data');

const ESI_FILES = Object.freeze({
    groups: 'groups.jsonl',
    graphics: 'graphics.jsonl',
    types: 'types.jsonl',
    stations: 'npcStations.jsonl',
    stargates: 'mapStargates.jsonl',
});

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
function getJsonlLines(fileName) {
    if (typeof fileName !== 'string' || !fileName.trim()) return [];

    let lines = jsonlCache.get(fileName);
    if (lines) return lines;

    const fullPath = path.join(ESI_DIR, fileName);
    if (!isPathInsideDir(ESI_DIR, fullPath)) {
        console.error(
            '[esiSearcher]',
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
            '[esiSearcher]',
            `Ошибка чтения "${fileName}": ${err.message}`,
        );
        return [];
    }
}

/**
 * Быстро извлекает положительное целое число по шаблону ключа из строки JSON
 * без полного парсинга объекта.
 *
 * @param {string} line Строка JSONL.
 * @param {string} fieldPattern Шаблон поля (например, '"graphicID"').
 * @returns {number} Извлечённое число или -1, если поле не найдено.
 */
export function extractIntField(line, fieldPattern) {
    const idx = line.indexOf(fieldPattern);
    if (idx === -1) return -1;

    let pos = idx + fieldPattern.length;
    const len = line.length;

    while (
        pos < len &&
        (line.charCodeAt(pos) <= 32 || line.charCodeAt(pos) === 58)
    ) {
        pos++;
    }

    let num = 0;
    let hasDigits = false;
    while (pos < len) {
        const code = line.charCodeAt(pos) - 48;
        if (code >= 0 && code <= 9) {
            num = num * 10 + code;
            hasDigits = true;
            pos++;
        } else {
            break;
        }
    }
    return hasDigits ? num : -1;
}

/**
 * Выполняет потоковый проход по строкам JSONL-файла с фильтрацией и колбэком.
 *
 * @param {string} fileName Имя JSONL-файла.
 * @param {object} options Параметры фильтрации и извлечения данных.
 */
export function queryJsonl(
    fileName,
    { intFilter, customPreFilter, extractMode, targetField, onMatch },
) {
    if (typeof onMatch !== 'function') return;

    const lines = getJsonlLines(fileName);
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line) continue;

        if (intFilter) {
            const val = extractIntField(line, intFilter.field);
            if (val === -1 || !intFilter.values.has(val)) continue;
        }

        if (customPreFilter && !customPreFilter(line)) continue;

        if (extractMode === 'intField') {
            const targetVal = extractIntField(line, targetField);
            if (targetVal !== -1) onMatch(targetVal, line);
        } else {
            try {
                const parsed = JSON.parse(line);
                onMatch(parsed, line);
            } catch {
                continue;
            }
        }
    }
}
