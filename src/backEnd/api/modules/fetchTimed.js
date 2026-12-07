// ./src/backEnd/api/modules/fetchTimed.js
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { elapsedMs } from '@/common/helpers.js';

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
export async function fetchTimed(url) {
    const t0 = performance.now();
    const timeoutMs = DEFAULT_SETTINGS.system?.esiTimeoutMs ?? 10000;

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
        console.error('[fetchTimed]', `Ошибка запроса ${url}: ${err.message}`);
        return { data: null, ms: elapsedMs(t0, 0) };
    }
}
