// ./src/backEnd/fileProcesses/downloader.js
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import https from 'node:https';
import { pipeline } from 'node:stream/promises';

const MAX_REDIRECTS = 5;
const IDLE_TIMEOUT_MS = 30000;

function fetchStream(url, redirectsLeft = MAX_REDIRECTS) {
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

function resolveFileName(finalUrl, headers) {
    const disposition = headers['content-disposition'];
    if (disposition) {
        const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
        if (utf8Match?.[1]) {
            return path.basename(decodeURIComponent(utf8Match[1]));
        }

        const asciiMatch = disposition.match(/filename="?([^";]+)"?/i);
        if (asciiMatch?.[1]) {
            return path.basename(asciiMatch[1]);
        }
    }

    const pathname = new URL(finalUrl).pathname;
    const baseName = path.basename(pathname);
    return baseName || `download_${Date.now()}`;
}

/**
 * Скачивает файл по URL и сохраняет его в указанную папку.
 *
 * @param {string} folderPath - Путь к папке, куда сохранить файл.
 * @param {string} internetAddressToLoadFile - URL файла для скачивания.
 * @returns {Promise<boolean>} - true при успехе, false при любой ошибке.
 */
export async function downloader(folderPath, internetAddressToLoadFile) {
    if (typeof folderPath !== 'string' || !folderPath.trim()) {
        return false;
    }
    if (
        typeof internetAddressToLoadFile !== 'string' ||
        !internetAddressToLoadFile.trim()
    ) {
        return false;
    }

    let tempFilePath = null;

    try {
        await fsp.mkdir(folderPath, { recursive: true });

        const { stream, finalUrl, headers } = await fetchStream(
            internetAddressToLoadFile,
        );
        const fileName = resolveFileName(finalUrl, headers);

        const targetFilePath = path.join(folderPath, fileName);
        tempFilePath = `${targetFilePath}.${Date.now()}.tmp`;

        const fileWriteStream = fs.createWriteStream(tempFilePath);
        await pipeline(stream, fileWriteStream);

        await fsp.rename(tempFilePath, targetFilePath);
        return true;
    } catch (error) {
        console.error(
            `[downloader] Ошибка при скачивании ${internetAddressToLoadFile}:`,
            error.message,
        );

        if (tempFilePath) {
            try {
                await fsp.rm(tempFilePath, { force: true });
            } catch {
                // Игнорируем ошибку очистки
            }
        }

        return false;
    }
}
