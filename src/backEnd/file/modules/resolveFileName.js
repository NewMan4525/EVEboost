// ./src/backEnd/file/modules/resolveFileName.js
import path from 'node:path';

/**
 * Определяет безопасное имя скачиваемого файла по заголовкам ответа или URL.
 *
 * @param {string} finalUrl - Итоговый URL после редиректов.
 * @param {import('node:http').IncomingHttpHeaders} headers - Заголовки HTTP-ответа.
 * @returns {string} Имя файла.
 */
export function resolveFileName(finalUrl, headers) {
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
