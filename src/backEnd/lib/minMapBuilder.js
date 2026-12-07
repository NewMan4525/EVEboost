// ./src/backEnd/lib/minMapBuilder.js
import fs from 'node:fs';
import { elapsedMs, getLibPath, saveV8Sync } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import { clearSearchCache } from './esiSearcher.js';
import { assembleMinMap } from './modules/assembleMinMap.js';
import { loadLandmarksData } from './modules/loadLandmarksData.js';
import {
    loadFactionMap,
    loadGraphicsMap,
    loadHullTypesMap,
} from './modules/loadSdeLookups.js';
import { loadSolarSystems } from './modules/loadSolarSystems.js';
import {
    loadGatesAndNeighbors,
    loadNpcStations,
} from './modules/loadSystemStructures.js';

const OUT_PATH = getLibPath('minMap');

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
