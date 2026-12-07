// ./src/common/modules/fetchLatestRelease.js
import https from 'node:https';
import {
    MAX_REDIRECTS,
    REQUEST_TIMEOUT_MS,
} from '@/common/constants/appConst.js';

/**
 * Загружает JSON с информацией о последнем релизе SDE, следуя редиректам.
 *
 * @param {string} url URL эндпоинта.
 * @param {number} [redirectsLeft=MAX_REDIRECTS] Остаток допустимых редиректов.
 * @returns {Promise<object>} Распарсенный JSON-объект первой строки ответа.
 */
export function fetchLatestRelease(url, redirectsLeft = MAX_REDIRECTS) {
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
