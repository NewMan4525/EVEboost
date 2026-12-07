// ./src/backEnd/main/modules/dictCache.js
import { loadV8 } from '@/backEnd/helpersBackEnd.js';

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
export function getDicts() {
    return cachedDicts ?? reloadDicts();
}
