// ./src/backEnd/file/modules/extractZipEntry.js
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';

function openReadStream(zipfile, entry) {
    return new Promise((resolve, reject) => {
        zipfile.openReadStream(entry, (err, readStream) => {
            if (err) return reject(err);
            resolve(readStream);
        });
    });
}

/**
 * Распаковывает отдельную запись (файл или папку) из открытого ZIP-архива
 * с проверкой защиты от выхода за пределы целевой директории (Zip Slip).
 *
 * @param {import('yauzl').ZipFile} zipfile - Открытый экземпляр архива.
 * @param {import('yauzl').Entry} entry - Запись внутри архива.
 * @param {string} resolvedTargetDir - Абсолютный путь к целевой папке.
 * @returns {Promise<void>}
 */
export async function extractZipEntry(zipfile, entry, resolvedTargetDir) {
    const destPath = path.resolve(resolvedTargetDir, entry.fileName);

    if (
        !destPath.startsWith(resolvedTargetDir + path.sep) &&
        destPath !== resolvedTargetDir
    ) {
        throw new Error(`Небезопасный путь внутри архива: ${entry.fileName}`);
    }

    if (entry.fileName.endsWith('/')) {
        await fsp.mkdir(destPath, { recursive: true });
        return;
    }

    await fsp.mkdir(path.dirname(destPath), { recursive: true });

    const readStream = await openReadStream(zipfile, entry);
    const writeStream = fs.createWriteStream(destPath);
    await pipeline(readStream, writeStream);
}
