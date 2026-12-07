// ./src/backEnd/api/fetchLatestBuildNumber.js
import { REQUEST_TIMEOUT_MS } from '@/common/constants/appConst.js';

/**
 * Получает актуальный номер сборки SDE с сервера CCP.
 *
 * @param {string} latestUrl - URL эндпоинта с информацией о последней сборке.
 * @returns {Promise<number|null>} Номер сборки или null при ошибке.
 */
export async function fetchLatestBuildNumber(latestUrl) {
    if (typeof latestUrl !== 'string' || !latestUrl.trim()) {
        console.error('[fetchLatestBuildNumber] Передан некорректный URL');
        return null;
    }

    try {
        const response = await fetch(latestUrl, {
            headers: { Accept: 'application/json' },
            signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        if (!response.ok) {
            console.error(
                `[fetchLatestBuildNumber] Ошибка HTTP: ${response.status}`,
            );
            return null;
        }

        const text = await response.text();
        const firstLine = text.trim().split('\n')[0];
        const data = JSON.parse(firstLine);
        const build = Number(data?.buildNumber ?? data?.build_number);

        if (!Number.isFinite(build)) {
            console.error(
                '[fetchLatestBuildNumber] Некорректный формат buildNumber в ответе',
            );
            return null;
        }

        return build;
    } catch (error) {
        console.error(
            '[fetchLatestBuildNumber] Ошибка получения номера сборки SDE:',
            error.message,
        );
        return null;
    }
}
