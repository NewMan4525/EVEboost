// ./src/backEnd/file/downloader.js
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fetchStream } from './modules/fetchStream.js';
import { resolveFileName } from './modules/resolveFileName.js';

/**
 * Скачивает файл по URL и атомарно сохраняет его в указанную папку.
 *
 * @param {string} folderPath - Путь к папке, куда сохранить файл.
 * @param {string} internetAddressToLoadFile - URL файла для скачивания.
 * @returns {Promise<boolean>} true при успехе, false при любой ошибке.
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
                // Игнорируем ошибку очистки временного файла
            }
        }

        return false;
    }
}
