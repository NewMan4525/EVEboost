// ./src/backEnd/lib/modules/loadSdeLookups.js
import { queryJsonl } from '../esiSearcher.js';

/**
 * Загружает справочник графики (graphicID -> sofHullName).
 *
 * @returns {Map<number, string>} Карта кодов корпусов по ID графики.
 */
export function loadGraphicsMap() {
    const graphicCodeById = new Map();
    queryJsonl('graphics.jsonl', {
        extractMode: 'json',
        onMatch: (gr) => {
            const id = Number(gr._key);
            if (!Number.isNaN(id) && gr.sofHullName) {
                graphicCodeById.set(id, String(gr.sofHullName).toLowerCase());
            }
        },
    });
    return graphicCodeById;
}

/**
 * Загружает справочник типов объектов (typeID -> sofHullName).
 *
 * @param {Map<number, string>} graphicCodeById Карта графики.
 * @returns {Map<number, string>} Карта кодов корпусов по typeID.
 */
export function loadHullTypesMap(graphicCodeById) {
    const hullCodeByTypeId = new Map();
    queryJsonl('types.jsonl', {
        extractMode: 'json',
        onMatch: (t) => {
            const tid = Number(t._key);
            const grId = Number(t.graphicID);
            const code = graphicCodeById.get(grId);
            if (!Number.isNaN(tid) && code) {
                hullCodeByTypeId.set(tid, code);
            }
        },
    });
    return hullCodeByTypeId;
}

/**
 * Загружает карту принадлежности сущностей к фракциям (entityID -> factionID).
 *
 * @param {string} fileName Имя JSONL-файла (mapRegions.jsonl или mapConstellations.jsonl).
 * @returns {Map<number, number>} Карта фракций.
 */
export function loadFactionMap(fileName) {
    const factionMap = new Map();
    queryJsonl(fileName, {
        extractMode: 'json',
        onMatch: (item) => {
            const id = Number(item._key);
            if (!Number.isNaN(id) && item.factionID) {
                factionMap.set(id, Number(item.factionID));
            }
        },
    });
    return factionMap;
}
