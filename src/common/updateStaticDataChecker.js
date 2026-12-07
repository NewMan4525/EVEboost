// ./src/common/updateStaticDataChecker.js
import fsp from 'node:fs/promises';
import { fetchLatestRelease } from './modules/fetchLatestRelease.js';

/**
 * Проверяет актуальность локальных статических данных.
 *
 * @param {string} staticDataVersionFile - Полный путь к локальному JSON-файлу версии.
 * @param {string} internetAddressToLoadFile - URL эндпоинта с актуальной версией SDE.
 * @returns {Promise<boolean>} true — локальная версия актуальна; false — требуется обновление или произошла ошибка.
 */
export async function updateStaticDataChecker(
    staticDataVersionFile,
    internetAddressToLoadFile,
) {
    if (
        typeof staticDataVersionFile !== 'string' ||
        !staticDataVersionFile.trim() ||
        typeof internetAddressToLoadFile !== 'string' ||
        !internetAddressToLoadFile.trim()
    ) {
        return false;
    }

    try {
        const localRaw = await fsp.readFile(staticDataVersionFile, 'utf8');
        const localData = JSON.parse(localRaw);
        const localVersion = Number(
            localData?.version ?? localData?.buildNumber,
        );

        if (!Number.isFinite(localVersion)) {
            return false;
        }

        const remoteData = await fetchLatestRelease(internetAddressToLoadFile);
        const remoteVersion = Number(
            remoteData?.buildNumber ??
                remoteData?.build_number ??
                remoteData?.version,
        );

        if (!Number.isFinite(remoteVersion)) {
            return false;
        }

        return localVersion === remoteVersion;
    } catch (error) {
        if (error.code !== 'ENOENT') {
            console.error(
                '[updateStaticDataChecker] Ошибка проверки актуальности:',
                error.message,
            );
        }
        return false;
    }
}
