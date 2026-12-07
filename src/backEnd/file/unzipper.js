// ./src/backEnd/file/unzipper.js
import fsp from 'node:fs/promises';
import path from 'node:path';
import yauzl from 'yauzl';
import { extractZipEntry } from './modules/extractZipEntry.js';

function openZip(zipPath) {
    return new Promise((resolve, reject) => {
        yauzl.open(zipPath, { lazyEntries: true }, (err, zipfile) => {
            if (err) return reject(err);
            resolve(zipfile);
        });
    });
}

/**
 * Распаковывает zip-архив в папку с именем этого архива (без расширения .zip),
 * созданную в той же директории, где лежит сам архив.
 *
 * @param {string} archivePath - Полный путь к zip-файлу.
 * @returns {Promise<boolean>} true при успехе, false при любой ошибке.
 */
export async function unzipper(archivePath) {
    if (typeof archivePath !== 'string' || !archivePath.trim()) {
        return false;
    }

    let zipfile = null;

    try {
        const stat = await fsp.stat(archivePath);
        if (!stat.isFile()) {
            console.error(
                `[unzipper] Указанный путь не является файлом: ${archivePath}`,
            );
            return false;
        }

        const parentDir = path.dirname(archivePath);
        const folderName = path.parse(archivePath).name;
        const resolvedTargetDir = path.resolve(parentDir, folderName);

        await fsp.mkdir(resolvedTargetDir, { recursive: true });
        zipfile = await openZip(archivePath);

        await new Promise((resolve, reject) => {
            let isAborted = false;

            const abort = (err) => {
                if (isAborted) return;
                isAborted = true;
                reject(err);
            };

            zipfile.on('error', abort);
            zipfile.on('end', resolve);

            zipfile.on('entry', async (entry) => {
                if (isAborted) return;
                try {
                    await extractZipEntry(zipfile, entry, resolvedTargetDir);
                    zipfile.readEntry();
                } catch (err) {
                    abort(err);
                }
            });

            zipfile.readEntry();
        });

        return true;
    } catch (error) {
        console.error(
            `[unzipper] Ошибка при распаковке ${archivePath}:`,
            error.message,
        );
        return false;
    } finally {
        if (zipfile) {
            try {
                zipfile.close();
            } catch {
                // Игнорируем ошибку закрытия
            }
        }
    }
}
