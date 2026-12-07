// ./src/backEnd/libProcesses/minMapBuilder.js
import fs from 'node:fs';
import { queryJsonl, clearSearchCache } from './esiSearcher.js';
import {
    FACTION_KEYS,
    FW_REGIONS,
    REGION_PIRATES,
} from '../../common/minMapSetMaps.js';
import {
    getLibPath,
    saveV8Sync,
    addToSetMap,
    elapsedMs,
} from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

const OUT_PATH = getLibPath('minMap');
const POCHVEN_REGION_ID = 10000070;
const WORMHOLE_REGION_MIN_ID = 11000000;
const TRIGLAVIAN_FACTION_ID = 500026;
const EDENCOM_FACTION_ID = 500027;

/**
 * Проверяет, существует ли уже собранный непустой файл minMap.
 *
 * @returns {boolean} true, если файл актуален и не требует пересборки.
 */
function isMinMapReady() {
    if (!OUT_PATH) return false;
    try {
        return fs.statSync(OUT_PATH).size > 0;
    } catch {
        return false;
    }
}

/**
 * Загружает справочник графики (graphicID -> sofHullName).
 *
 * @returns {Map<number, string>} Карта кодов корпусов по ID графики.
 */
function loadGraphicsMap() {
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
function loadHullTypesMap(graphicCodeById) {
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
function loadFactionMap(fileName) {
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

/**
 * Собирает памятники (Landmarks) и определяет системы вторжений Триглавов / Эденкома.
 *
 * @param {Map<number, string>} graphicCodeById Карта графики.
 * @returns {{ sysLandmarks: Map<number, Set<string>>, trigSystemIds: Set<number>, edencomSystemIds: Set<number> }}
 */
function loadLandmarksData(graphicCodeById) {
    const sysLandmarks = new Map();
    const trigSystemIds = new Set();
    const edencomSystemIds = new Set();

    queryJsonl('landmarks.jsonl', {
        extractMode: 'json',
        onMatch: (lm) => {
            const sysId = Number(lm.solarSystemID);
            if (Number.isNaN(sysId)) return;

            const code = graphicCodeById.get(Number(lm.graphicID));
            if (code) addToSetMap(sysLandmarks, sysId, code);

            const text = `${lm.name?.en ?? ''} ${lm.description?.en ?? ''}`;
            if (/Triglavian/i.test(text)) {
                trigSystemIds.add(sysId);
            } else if (/EDENCOM/i.test(text)) {
                edencomSystemIds.add(sysId);
            }
        },
    });

    return { sysLandmarks, trigSystemIds, edencomSystemIds };
}

/**
 * Определяет сторону вторжения для солнечной системы.
 *
 * @param {number} sysId ID системы.
 * @param {number} regId ID региона.
 * @param {number | null} rawFactionId ID фракции.
 * @param {Set<number>} trigSystemIds Системы с памятниками Триглавов.
 * @param {Set<number>} edencomSystemIds Системы с памятниками Эденкома.
 * @returns {string | null} 'triglavian', 'edencom' или null.
 */
function resolveInvasionSide(
    sysId,
    regId,
    rawFactionId,
    trigSystemIds,
    edencomSystemIds,
) {
    if (
        regId === POCHVEN_REGION_ID ||
        Number(rawFactionId) === TRIGLAVIAN_FACTION_ID ||
        trigSystemIds.has(sysId)
    ) {
        return 'triglavian';
    }
    if (
        Number(rawFactionId) === EDENCOM_FACTION_ID ||
        edencomSystemIds.has(sysId)
    ) {
        return 'edencom';
    }
    return null;
}

/**
 * Загружает и нормализует данные обо всех солнечных системах.
 *
 * @param {object} context Контекст фракций и вторжений.
 * @returns {Map<number, object>} Карта систем по solarSystemID.
 */
function loadSolarSystems({
    constFaction,
    regionFaction,
    trigSystemIds,
    edencomSystemIds,
}) {
    const sysById = new Map();

    queryJsonl('mapSolarSystems.jsonl', {
        extractMode: 'json',
        onMatch: (s) => {
            const id = Number(s._key);
            const name = s.name?.en ? String(s.name.en) : null;
            if (Number.isNaN(id) || !name) return;

            const regId = Number(s.regionID);
            const conId = Number(s.constellationID);
            const rawFactionId =
                s.factionID ??
                constFaction.get(conId) ??
                regionFaction.get(regId) ??
                null;
            const owner = rawFactionId
                ? (FACTION_KEYS.get(Number(rawFactionId)) ?? null)
                : null;

            const sec = Number(Number(s.securityStatus ?? 0).toFixed(2));
            const isWormhole = regId >= WORMHOLE_REGION_MIN_ID;
            const fwZone =
                !isWormhole && sec > 0 && sec < 0.45
                    ? (FW_REGIONS.get(regId) ?? null)
                    : null;
            const pirateKey =
                regId === POCHVEN_REGION_ID
                    ? 'triglavian'
                    : (REGION_PIRATES.get(regId) ?? null);

            sysById.set(id, {
                id,
                name,
                sec,
                owner,
                fwZone,
                pirateKey,
                invasionSide: resolveInvasionSide(
                    id,
                    regId,
                    rawFactionId,
                    trigSystemIds,
                    edencomSystemIds,
                ),
                isWormhole,
            });
        },
    });

    return sysById;
}

/**
 * Собирает гиперворота и вычисляет соседние системы.
 *
 * @param {Map<number, string>} hullCodeByTypeId Карта типов корпусов.
 * @param {Map<number, object>} sysById Карта солнечных систем.
 * @returns {{ sysGates: Map<number, Set<string>>, sysNeighbors: Map<number, Set<string>> }}
 */
function loadGatesAndNeighbors(hullCodeByTypeId, sysById) {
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
function loadNpcStations(hullCodeByTypeId) {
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

/**
 * Объединяет собранные справочники в итоговую карту систем Map<systemName, SystemRecord>.
 *
 * @param {object} data Все загруженные справочники по системам.
 * @returns {Map<string, object>} Итоговая карта систем.
 */
function assembleMinMap({
    sysById,
    sysNeighbors,
    sysStations,
    sysGates,
    sysLandmarks,
}) {
    const minMap = new Map();

    for (const [sysId, s] of sysById) {
        const neighborsSet = sysNeighbors.get(sysId);
        const stationsSet = sysStations.get(sysId);
        const gatesSet = sysGates.get(sysId);
        const landmarksSet = sysLandmarks.get(sysId);

        const sentrySet = new Set();
        if (!s.isWormhole && s.sec > 0 && s.owner) sentrySet.add(s.owner);
        if (
            s.pirateKey &&
            s.pirateKey !== 'rogueDrones' &&
            s.pirateKey !== 'triglavian'
        ) {
            sentrySet.add(s.pirateKey);
        }

        minMap.set(s.name, {
            name: s.name,
            neighbors: neighborsSet?.size > 0 ? [...neighborsSet] : null,
            owner: s.owner,
            stations: stationsSet?.size > 0 ? [...stationsSet] : null,
            gates: gatesSet?.size > 0 ? [...gatesSet] : null,
            sentry: sentrySet.size > 0 ? [...sentrySet] : null,
            factionNpc: s.owner,
            pirateNpc: s.pirateKey,
            fw: s.fwZone,
            invasionSide: s.invasionSide,
            landmarks: landmarksSet?.size > 0 ? [...landmarksSet] : null,
            sec: s.sec,
        });
    }

    return minMap;
}

/**
 * Собирает и сохраняет на диск бинарную карту солнечных систем minMap.
 *
 * @param {boolean} [forceRebuild=false] Принудительно пересобрать карту, даже если файл существует.
 * @returns {boolean} true при успешной сборке или актуальности файла, false при ошибке.
 */
export function buildMinMap(forceRebuild = false) {
    if (!forceRebuild && isMinMapReady()) {
        logger('minMap', 'ok');
        return true;
    }

    try {
        const startTime = performance.now();
        console.info(
            '[minMapBuilder]',
            'Начинаем сборку карты систем minMap...',
        );

        const graphicCodeById = loadGraphicsMap();
        const hullCodeByTypeId = loadHullTypesMap(graphicCodeById);
        const regionFaction = loadFactionMap('mapRegions.jsonl');
        const constFaction = loadFactionMap('mapConstellations.jsonl');
        const { sysLandmarks, trigSystemIds, edencomSystemIds } =
            loadLandmarksData(graphicCodeById);

        const sysById = loadSolarSystems({
            constFaction,
            regionFaction,
            trigSystemIds,
            edencomSystemIds,
        });
        const { sysGates, sysNeighbors } = loadGatesAndNeighbors(
            hullCodeByTypeId,
            sysById,
        );
        const sysStations = loadNpcStations(hullCodeByTypeId);

        const minMap = assembleMinMap({
            sysById,
            sysNeighbors,
            sysStations,
            sysGates,
            sysLandmarks,
        });

        saveV8Sync('minMap', minMap);
        clearSearchCache();
        logger('minMap', 'ok');
        console.info(
            '[minMapBuilder]',
            `Сборка minMap завершена за ${elapsedMs(startTime)} мс.`,
        );
        return true;
    } catch (err) {
        logger('minMap', 'err');
        console.error(
            '[minMapBuilder]',
            `Ошибка сборки карты систем: ${err.message}`,
        );
        return false;
    }
}
