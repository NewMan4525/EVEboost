// ./src/common/updateStaticDataChecker.js
import fsp from 'node:fs/promises';
import https from 'node:https';

const MAX_REDIRECTS = 5;
const REQUEST_TIMEOUT_MS = 15000;

function fetchLatestRelease(url, redirectsLeft = MAX_REDIRECTS) {
    return new Promise((resolve, reject) => {
        const req = https.get(
            url,
            { headers: { Accept: 'application/json' } },
            (res) => {
                const { statusCode, headers } = res;

                if (statusCode >= 300 && statusCode < 400 && headers.location) {
                    res.resume();
                    if (redirectsLeft <= 0) {
                        return reject(new Error('Превышен лимит редиректов'));
                    }
                    const nextUrl = new URL(headers.location, url).toString();
                    return resolve(
                        fetchLatestRelease(nextUrl, redirectsLeft - 1),
                    );
                }

                if (statusCode < 200 || statusCode >= 300) {
                    res.resume();
                    return reject(new Error(`HTTP ${statusCode}`));
                }

                let rawData = '';
                res.setEncoding('utf8');
                res.on('error', reject);
                res.on('data', (chunk) => {
                    rawData += chunk;
                });
                res.on('end', () => {
                    try {
                        const firstLine = rawData.trim().split('\n')[0];
                        resolve(JSON.parse(firstLine));
                    } catch (err) {
                        reject(err);
                    }
                });
            },
        );

        req.setTimeout(REQUEST_TIMEOUT_MS, () => {
            req.destroy(new Error('Таймаут запроса'));
        });

        req.on('error', reject);
    });
}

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
