// ./src/backEnd/mainProcess/lineMaker.js
import { loadV8 } from '../helpersBackEnd.js';

const DICT_SCHEMAS = Object.freeze({
    ships: 'map',
    modules: 'map',
    docks: 'map',
    permanents: 'set',
    stations: 'map',
    gates: 'map',
    sentryGuns: 'map',
    landmarks: 'map',
    specials: 'map',
});

let cachedDicts = null;

/**
 * Загружает или перезагружает V8-словари ресурсов с диска в оперативную память.
 *
 * @returns {Readonly<Record<string, Map<string, string[]> | Set<string>>>} Карта словарей.
 */
export function reloadDicts() {
    const loaded = {};
    for (const [name, type] of Object.entries(DICT_SCHEMAS)) {
        const fallback = type === 'set' ? new Set() : new Map();
        loaded[name] = loadV8(name, fallback);
    }
    cachedDicts = Object.freeze(loaded);
    return cachedDicts;
}

/**
 * Возвращает кэшированные словари ресурсов, выполняя ленивую загрузку при первом вызове.
 *
 * @returns {Readonly<Record<string, Map<string, string[]> | Set<string>>>} Карта словарей.
 */
function getDicts() {
    return cachedDicts ?? reloadDicts();
}

/**
 * Добавляет все элементы массива строк в целевой Set.
 *
 * @param {Set<string>} targetSet Результирующий набор уникальных путей.
 * @param {string[] | undefined} list Массив путей из словаря.
 */
function appendListToSet(targetSet, list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item) targetSet.add(item);
    }
}

/**
 * Собирает плоский список уникальных путей к файлам ресурсов по заданным категориям.
 *
 * @param {Array<{ dict: string, codes?: string[] }>} categories Список категорий и кодов сущностей.
 * @returns {string[]} Массив уникальных путей к файлам на диске.
 */
export function buildPathsList(categories) {
    if (!Array.isArray(categories) || categories.length === 0) {
        return [];
    }

    const dicts = getDicts();
    const uniquePaths = new Set();

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        if (!category || typeof category.dict !== 'string') continue;

        const target = dicts[category.dict];
        if (!target) continue;

        // 1. Если библиотека — плоский Set (например, permanents)
        if (target instanceof Set) {
            for (const filePath of target) {
                if (filePath) uniquePaths.add(filePath);
            }
            continue;
        }

        // 2. Если передан Map, но codes не указаны — берём все записи словаря
        if (!Array.isArray(category.codes)) {
            for (const list of target.values()) {
                appendListToSet(uniquePaths, list);
            }
            continue;
        }

        // 3. Если передан конкретный список кодов
        for (let j = 0; j < category.codes.length; j++) {
            appendListToSet(uniquePaths, target.get(category.codes[j]));
        }
    }

    return [...uniquePaths];
}
