// ./src/backEnd/api/modules/loadSystemIdToNameMap.js
import { queryJsonl, clearSearchCache } from '@/backEnd/lib/esiSearcher.js';

/**
 * Загружает карту соответствия ID солнечной системы её английскому названию.
 *
 * @returns {Map<number, string>} Карта systemID -> systemName.
 */
export function loadSystemIdToNameMap() {
    const idToName = new Map();
    queryJsonl('mapSolarSystems.jsonl', {
        extractMode: 'json',
        onMatch: (s) => {
            const id = Number(s._key);
            if (!Number.isNaN(id) && s.name) {
                idToName.set(
                    id,
                    s.name?.en ? String(s.name.en) : String(s.name),
                );
            }
        },
    });
    clearSearchCache();
    return idToName;
}
