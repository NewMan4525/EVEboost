// ./src/backEnd/api/modules/parseTrigEdenSovereignty.js
import { logger } from '@scripts/logger.js';

const TRIGLAVIAN_FACTION_ID = 500026;
const EDENCOM_FACTION_ID = 500027;

/**
 * Извлекает системы под контролем Триглавов и Эденкома.
 *
 * @param {{ data: Array<object> | null, ms: string }} res Ответ от ESI.
 * @param {Map<number, string>} idToName Карта ID -> имя системы.
 * @returns {Set<string>} Множество систем Triglavian / EDENCOM.
 */
export function parseTrigEdenSovereignty(res, idToName) {
    const trigEden = new Set();
    if (!res.data) {
        logger('sovereignty/map/', 'err');
        return trigEden;
    }

    for (const sv of res.data) {
        const fid = Number(sv.faction_id);
        if (fid === TRIGLAVIAN_FACTION_ID || fid === EDENCOM_FACTION_ID) {
            const name = idToName.get(Number(sv.system_id));
            if (name) trigEden.add(name);
        }
    }

    logger(
        'sovereignty/map/',
        `${[...trigEden].join(',') || 'none'} [${res.ms}ms]`,
    );
    return trigEden;
}
