// ./src/backEnd/lib/modules/loadSolarSystems.js
import {
    FACTION_KEYS,
    FW_REGIONS,
    REGION_PIRATES,
} from '@/common/constants/eveThings.js';
import { queryJsonl } from '../esiSearcher.js';

const POCHVEN_REGION_ID = 10000070;
const WORMHOLE_REGION_MIN_ID = 11000000;
const TRIGLAVIAN_FACTION_ID = 500026;
const EDENCOM_FACTION_ID = 500027;

/**
 * Определяет сторону вторжения для солнечной системы.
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
export function loadSolarSystems({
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
