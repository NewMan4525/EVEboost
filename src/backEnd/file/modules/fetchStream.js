// ./src/backEnd/file/modules/fetchStream.js
import http from 'node:http';
import https from 'node:https';
import { MAX_REDIRECTS } from '@/common/constants/appConst.js';

const IDLE_TIMEOUT_MS = 30000;

/**
 * Выполняет потоковый GET-запрос с автоматическим следованием редиректам.
 *
 * @param {string} url - Целевой URL.
 * @param {number} [redirectsLeft=MAX_REDIRECTS] - Остаток допустимых редиректов.
 * @returns {Promise<{ stream: http.IncomingMessage, finalUrl: string, headers: http.IncomingHttpHeaders }>}
 */
export function fetchStream(url, redirectsLeft = MAX_REDIRECTS) {
    return new Promise((resolve, reject) => {
        const parsedUrl = new URL(url);
        const client = parsedUrl.protocol === 'https:' ? https : http;

        const req = client.get(parsedUrl, (res) => {
            const { statusCode, headers } = res;

            if (statusCode >= 300 && statusCode < 400 && headers.location) {
                res.resume();
                if (redirectsLeft <= 0) {
                    return reject(new Error('Превышен лимит редиректов'));
                }
                const nextUrl = new URL(headers.location, url).toString();
                return resolve(fetchStream(nextUrl, redirectsLeft - 1));
            }

            if (statusCode < 200 || statusCode >= 300) {
                res.resume();
                return reject(new Error(`Ошибка сервера: HTTP ${statusCode}`));
            }

            resolve({ stream: res, finalUrl: url, headers });
        });

        req.setTimeout(IDLE_TIMEOUT_MS, () => {
            req.destroy(new Error('Поток данных прерван по таймауту'));
        });

        req.on('error', reject);
    });
}
