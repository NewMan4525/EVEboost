// ./src/backEnd/apiProcesses/esiStatusUpdater.js
import fs from 'node:fs';
import { queryJsonl, clearSearchCache } from '../libProcesses/esiSearcher.js';
import { USER_SETTINGS } from '../../common/userSettings.js';
import { getLibPath, saveV8Sync, elapsedMs } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

const OUT_PATH = getLibPath('liveEvents');

const ESI_BASE = 'https://evetech.net';
const INSURGENCY_URL = 'https://eveonline.com';

const GURISTAS_FACTION_ID = 500010;
const ANGEL_FACTION_ID = 500011;
const TRIGLAVIAN_FACTION_ID = 500026;
const EDENCOM_FACTION_ID = 500027;

const HEADERS = Object.freeze({
    'User-Agent': 'EVEboost-Client/2.0 (contact@eveboost.local)',
    Accept: 'application/json',
    'X-Compatibility-Date': '2026-11-19',
});

/**
 * Выполняет HTTP GET запрос с таймаутом и замером времени ответа.
 *
 * @param {string} url Целевой URL.
 * @returns {Promise<{ data: Array<object> | null, ms: string }>} Результат запроса и время в мс.
 */
async function fetchTimed(url) {
    const t0 = performance.now();
    const timeoutMs = USER_SETTINGS.system?.esiTimeoutMs ?? 10000;

    try {
        const res = await fetch(url, {
            headers: HEADERS,
            signal: AbortSignal.timeout(timeoutMs),
        });
        if (!res.ok) {
            return { data: null, ms: elapsedMs(t0, 0) };
        }
        const data = await res.json();
        return {
            data: Array.isArray(data) ? data : null,
            ms: elapsedMs(t0, 0),
        };
    } catch (err) {
        console.error(
            '[esiStatusUpdater]',
            `Ошибка запроса ${url}: ${err.message}`,
        );
        return { data: null, ms: elapsedMs(t0, 0) };
    }
}

/**
 * Загружает карту соответствия ID солнечной системы её английскому названию.
 *
 * @returns {Map<number, string>} Карта systemID -> systemName.
 */
function loadSystemIdToNameMap() {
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
