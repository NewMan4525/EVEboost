import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';

function openZip(zipPath) {
    return new Promise((resolve, reject) => {
        yauzl.open(zipPath, { lazyEntries: true }, (err, zipfile) => {
            if (err) return reject(err);
            resolve(zipfile);
        });
    });
}

function openReadStream(zipfile, entry) {
    return new Promise((resolve, reject) => {
        zipfile.openReadStream(entry, (err, readStream) => {
            if (err) return reject(err);
            resolve(readStream);
        });
    });
}

/**
 * Распаковывает zip-архив в папку с именем этого архива (без расширения .zip),
 * созданную в той же директории, где лежит сам архив.
 *
 * @param {string} archivePath - Полный путь к zip-файлу.
 * @returns {Promise<boolean>} - true при успехе, false при любой ошибке.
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

        // Формируем путь к папке с именем архива (без .zip) рядом с самим архивом
        const parentDir = path.dirname(archivePath);
        const folderName = path.parse(archivePath).name;
        const targetDir = path.join(parentDir, folderName);
        const resolvedTargetDir = path.resolve(targetDir);

        await fsp.mkdir(resolvedTargetDir, { recursive: true });

        zipfile = await openZip(archivePath);

        await new Promise((resolve, reject) => {
            zipfile.on('error', reject);
            zipfile.on('end', resolve);

            zipfile.on('entry', async (entry) => {
                try {
                    const destPath = path.resolve(
                        resolvedTargetDir,
                        entry.fileName,
                    );

                    // Защита от Zip Slip (выхода за пределы целевой папки)
                    if (
                        !destPath.startsWith(resolvedTargetDir + path.sep) &&
                        destPath !== resolvedTargetDir
                    ) {
                        throw new Error(
                            `Небезопасный путь внутри архива: ${entry.fileName}`,
                        );
                    }

                    if (/\/$/.test(entry.fileName)) {
                        await fsp.mkdir(destPath, { recursive: true });
                        zipfile.readEntry();
                        return;
                    }

                    await fsp.mkdir(path.dirname(destPath), {
                        recursive: true,
                    });

                    const readStream = await openReadStream(zipfile, entry);
                    const writeStream = fs.createWriteStream(destPath);

                    await pipeline(readStream, writeStream);
                    zipfile.readEntry();
                } catch (err) {
                    reject(err);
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
