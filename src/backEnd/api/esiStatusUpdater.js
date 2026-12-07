// ./src/backEnd/api/esiStatusUpdater.js
import fs from 'node:fs';
import { getLibPath, saveV8Sync } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import { fetchTimed } from './modules/fetchTimed.js';
import { loadSystemIdToNameMap } from './modules/loadSystemIdToNameMap.js';
import { parseIncursions } from './modules/parseIncursions.js';
import { parseInsurgencies } from './modules/parseInsurgencies.js';
import { parseTrigEdenSovereignty } from './modules/parseTrigEdenSovereignty.js';

const OUT_PATH = getLibPath('liveEvents');
const ESI_BASE = 'https://evetech.net';
const INSURGENCY_URL = 'https://eveonline.com';

/**
 * Создаёт пустой файл кэша событий, если он ещё не существует.
 */
function ensureFallbackCache() {
    if (!fs.existsSync(OUT_PATH)) {
        saveV8Sync('liveEvents', {
            sansha: new Set(),
            insurgency: new Set(),
            trigEden: new Set(),
        });
    }
    logger('incursions', 'err');
    logger('insurgency angel', 'err');
    logger('insurgency guristas', 'err');
    logger('sovereignty/map/', 'err');
}

/**
 * Запрашивает актуальные игровые события EVE Online (вторжения, инсургенции, суверенитет)
 * и сохраняет их в локальный V8-кэш liveEvents.
 *
 * @returns {Promise<boolean>} true при успешном обновлении хотя бы одного источника.
 */
export async function updateEsiStatus() {
    const [incRes, insRes, sovRes] = await Promise.all([
        fetchTimed(`${ESI_BASE}/incursions`),
        fetchTimed(INSURGENCY_URL),
        fetchTimed(`${ESI_BASE}/sovereignty/map`),
    ]);

    if (!incRes.data && !insRes.data && !sovRes.data) {
        ensureFallbackCache();
        return false;
    }

    const idToName = loadSystemIdToNameMap();

    const sansha = parseIncursions(incRes, idToName);
    const insurgency = parseInsurgencies(insRes);
    const trigEden = parseTrigEdenSovereignty(sovRes, idToName);

    saveV8Sync('liveEvents', { sansha, insurgency, trigEden });
    return true;
}
