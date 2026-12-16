// ./src/OS/zipExtractor.js
import fs from 'node:fs';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import yauzl from 'yauzl';
import { dirCreate } from '@/OS/dirCreate.js';
import { fileChecker } from '@/OS/fileChecker.js';
import { isNonEmptyString } from '@/common/helpers.js';

function resolveSafeEntryPath(targetDir, entryFileName) {
  const rootPath = path.resolve(targetDir);
  if (rootPath.toLowerCase().includes('.asar')) return null;
  const destPath = path.resolve(rootPath, entryFileName);
  const relative = path.relative(rootPath, destPath);
  return relative.startsWith('..') || path.isAbsolute(relative)
    ? null
    : destPath;
}

function openReadStreamAsync(zipFile, entry) {
  return new Promise((resolve, reject) => {
    zipFile.openReadStream(entry, (err, stream) =>
      err ? reject(err) : resolve(stream),
    );
  });
}

async function extractEntry(zipFile, entry, destPath) {
  if (entry.fileName.endsWith('/')) {
    await dirCreate(destPath);
    return;
  }
  await dirCreate(path.dirname(destPath));
  const readStream = await openReadStreamAsync(zipFile, entry);
  await pipeline(readStream, fs.createWriteStream(destPath));
}

function processArchive(zipPath, targetDir) {
  return new Promise((resolve, reject) => {
    yauzl.open(zipPath, { lazyEntries: true }, (openErr, zipFile) => {
      if (openErr || !zipFile)
        return reject(openErr ?? new Error('Не удалось открыть ZIP'));
      let extractedFiles = 0;

      zipFile.on('error', reject);
      zipFile.on('end', () =>
        resolve({ extractedFiles, targetDir: path.resolve(targetDir) }),
      );
      zipFile.on('entry', async (entry) => {
        try {
          const destPath = resolveSafeEntryPath(targetDir, entry.fileName);
          if (!destPath)
            throw new Error(`Небезопасный путь (Zip-Slip): ${entry.fileName}`);
          await extractEntry(zipFile, entry, destPath);
          if (!entry.fileName.endsWith('/')) extractedFiles += 1;
          zipFile.readEntry();
        } catch (err) {
          zipFile.close();
          reject(err);
        }
      });
      zipFile.readEntry();
    });
  });
}

/**
 * Распаковывает ZIP-архив в указанную директорию с помощью yauzl.
 *
 * @param {string} zipPath - Абсолютный путь к ZIP-файлу.
 * @param {string} targetDir - Абсолютный путь к целевой папке распаковки.
 * @returns {Promise<{ ok: true, data: { extractedFiles: number, targetDir: string } } | { ok: false, error: string }>}
 */
export async function extractZipArchive(zipPath, targetDir) {
  if (!isNonEmptyString(zipPath) || !isNonEmptyString(targetDir)) {
    return { ok: false, error: 'Некорректные пути архива или назначения' };
  }
  if (!(await fileChecker(zipPath)) || !(await dirCreate(targetDir))) {
    return {
      ok: false,
      error: `Архив не найден или не создана папка: ${zipPath}`,
    };
  }

  try {
    const data = await processArchive(zipPath, targetDir);
    return { ok: true, data };
  } catch (error) {
    console.error(`[OS:zipExtractor] Ошибка распаковки "${zipPath}":`, error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Сбой распаковки',
    };
  }
}
