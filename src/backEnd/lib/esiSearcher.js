// ./src/backEnd/lib/esiSearcher.js
import { extractIntField } from './modules/extractIntField.js';
import { clearSearchCache, getJsonlLines } from './modules/jsonlCacheReader.js';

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

export { clearSearchCache, extractIntField };
