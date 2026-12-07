// ./src/backEnd/lib/modules/loadSystemStructures.js
import { addToSetMap } from '@/common/helpers.js';
import { queryJsonl } from '../esiSearcher.js';

/**
 * Собирает гиперворота и вычисляет соседние системы.
 *
 * @param {Map<number, string>} hullCodeByTypeId Карта типов корпусов.
 * @param {Map<number, object>} sysById Карта солнечных систем.
 * @returns {{ sysGates: Map<number, Set<string>>, sysNeighbors: Map<number, Set<string>> }}
 */
export function loadGatesAndNeighbors(hullCodeByTypeId, sysById) {
    const stargateToSysId = new Map();
    const rawGates = [];
    const sysGates = new Map();

    queryJsonl('mapStargates.jsonl', {
        extractMode: 'json',
        onMatch: (g) => {
            const gateId = Number(g._key);
            const sysId = Number(g.solarSystemID);
            const destGateId = Number(g.destination?.stargateID);
            const typeId = Number(g.typeID);

            if (!Number.isNaN(gateId) && !Number.isNaN(sysId)) {
                stargateToSysId.set(gateId, sysId);
                rawGates.push({ sysId, destGateId });

                const code = hullCodeByTypeId.get(typeId);
                if (code) addToSetMap(sysGates, sysId, code);
            }
        },
    });

    const sysNeighbors = new Map();
    for (let i = 0; i < rawGates.length; i++) {
        const { sysId, destGateId } = rawGates[i];
        const neighborSysId = stargateToSysId.get(destGateId);
        const neighborInfo = sysById.get(neighborSysId);
        if (neighborInfo) {
            addToSetMap(sysNeighbors, sysId, neighborInfo.name);
        }
    }

    return { sysGates, sysNeighbors };
}

/**
 * Собирает NPC-станции по солнечным системам.
 *
 * @param {Map<number, string>} hullCodeByTypeId Карта типов корпусов.
 * @returns {Map<number, Set<string>>} Карта станций по ID системы.
 */
export function loadNpcStations(hullCodeByTypeId) {
    const sysStations = new Map();
    queryJsonl('npcStations.jsonl', {
        extractMode: 'json',
        onMatch: (st) => {
            const sysId = Number(st.solarSystemID);
            const code = hullCodeByTypeId.get(Number(st.typeID));
            if (!Number.isNaN(sysId) && code) {
                addToSetMap(sysStations, sysId, code);
            }
        },
    });
    return sysStations;
}
