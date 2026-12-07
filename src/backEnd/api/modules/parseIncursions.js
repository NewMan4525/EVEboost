// ./src/backEnd/api/modules/parseIncursions.js
import { logger } from '@scripts/logger.js';

/**
 * Извлекает системы вторжений Саньши (Incursions).
 *
 * @param {{ data: Array<object> | null, ms: string }} res Ответ от ESI.
 * @param {Map<number, string>} idToName Карта ID -> имя системы.
 * @returns {Set<string>} Множество названий систем под вторжением.
 */
export function parseIncursions(res, idToName) {
    const sansha = new Set();
    if (!res.data) {
        logger('incursions', 'err');
        return sansha;
    }

    for (const item of res.data) {
        const staging = idToName.get(Number(item.staging_solar_system_id));
        if (staging) sansha.add(staging);

        for (const sysId of item.infested_solar_systems ?? []) {
            const name = idToName.get(Number(sysId));
            if (name) sansha.add(name);
        }
    }

    logger('incursions', `${[...sansha].join(',') || 'none'} [${res.ms}ms]`);
    return sansha;
}
