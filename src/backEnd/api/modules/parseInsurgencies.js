// ./src/backEnd/api/modules/parseInsurgencies.js
import { logger } from '@scripts/logger.js';

const GURISTAS_FACTION_ID = 500010;
const ANGEL_FACTION_ID = 500011;

/**
 * Извлекает системы пиратских инсургенций (Guristas / Angel Cartel).
 *
 * @param {{ data: Array<object> | null, ms: string }} res Ответ от API EVE.
 * @returns {Set<string>} Объединённое множество систем инсургенций.
 */
export function parseInsurgencies(res) {
    const insurgency = new Set();
    if (!res.data) {
        logger('insurgency angel', 'err');
        logger('insurgency guristas', 'err');
        return insurgency;
    }

    const angelList = new Set();
    const guristasList = new Set();

    for (const campaign of res.data) {
        if (campaign.state !== 'ACTIVE') continue;

        const factionId = Number(campaign.pirateFactionId);
        const systems = [
            campaign.originSolarSystem?.name,
            ...(campaign.insurgencies ?? []).map((e) => e.solarSystem?.name),
        ].filter(Boolean);

        for (const sysName of systems) {
            insurgency.add(sysName);
            if (factionId === GURISTAS_FACTION_ID) guristasList.add(sysName);
            if (factionId === ANGEL_FACTION_ID) angelList.add(sysName);
        }
    }

    logger(
        'insurgency angel',
        `${[...angelList].join(',') || 'none'} [${res.ms}ms]`,
    );
    logger(
        'insurgency guristas',
        `${[...guristasList].join(',') || 'none'} [${res.ms}ms]`,
    );
    return insurgency;
}
