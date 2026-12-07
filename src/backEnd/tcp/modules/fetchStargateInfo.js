// ./src/backEnd/tcp/modules/fetchStargateInfo.js
const ESI_BASE_URL = 'https://evetech.net';
const ESI_TIMEOUT_MS = 5000;

/** @type {Map<string, { name: string | null, destinationSystemId: number | null }>} */
const stargateCache = new Map();

/**
 * Запрашивает и кэширует данные о гиперворотах из EVE ESI API.
 *
 * @param {string} gateId - Идентификатор гиперворот.
 * @returns {Promise<{ name: string | null, destinationSystemId: number | null } | null>} Данные ворот или null при ошибке.
 */
export async function fetchStargateInfo(gateId) {
    if (!gateId) {
        return null;
    }

    if (stargateCache.has(gateId)) {
        return stargateCache.get(gateId) ?? null;
    }

    try {
        const response = await fetch(
            `${ESI_BASE_URL}/universe/stargates/${encodeURIComponent(gateId)}/`,
            {
                headers: {
                    'User-Agent':
                        'EVEboost-Client/2.0 (contact@eveboost.local)',
                    Accept: 'application/json',
                },
                signal: AbortSignal.timeout(ESI_TIMEOUT_MS),
            },
        );

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        const info = {
            name: typeof data?.name === 'string' ? data.name : null,
            destinationSystemId: data?.destination?.system_id ?? null,
        };

        stargateCache.set(gateId, info);
        return info;
    } catch {
        return null;
    }
}
