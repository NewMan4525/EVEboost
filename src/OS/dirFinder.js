// ./src/OS/dirFinder.js
import fs from 'node:fs/promises';
import path from 'node:path';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Извлекает номер сборки из имени папки вида eve-online-static-data-3844434-jsonl.
 *
 * @param {string} dirName - Имя директории.
 * @param {string} prefix - Ожидаемый префикс папки.
 * @param {string} suffix - Ожидаемый суффикс папки.
 * @returns {number} Целочисленный номер сборки или 0.
 */
function parseBuildFromDirName(dirName, prefix, suffix) {
  if (!dirName.startsWith(prefix) || !dirName.endsWith(suffix)) {
    return 0;
  }

  const rawBuild = dirName.slice(prefix.length, dirName.length - suffix.length);
  const parsed = Number(rawBuild);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * Ищет директорию SDE в рабочей папке по заданному префиксу.
 *
 * @param {string} parentDir - Абсолютный путь к родительской папке.
 * @param {string} prefix - Префикс имени папки.
 * @param {string} suffix - Суффикс имени папки.
 * @returns {Promise<{
 *   ok: true,
 *   data: { dirName: string, dirPath: string, buildNumber: number } | null
 * } | { ok: false, error: string }>} Результат поиска.
 */
export async function findSdeDirectory(parentDir, prefix, suffix) {
  if (!isNonEmptyString(parentDir) || !isNonEmptyString(prefix)) {
    return {
      ok: false,
      error: 'Некорректные параметры поиска директории SDE',
    };
  }

  try {
    const entries = await fs.readdir(parentDir, { withFileTypes: true });
    const match = entries.find(
      (entry) => entry.isDirectory() && entry.name.startsWith(prefix),
    );

    if (!match) {
      return { ok: true, data: null };
    }

    return {
      ok: true,
      data: {
        dirName: match.name,
        dirPath: path.join(parentDir, match.name),
        buildNumber: parseBuildFromDirName(match.name, prefix, suffix),
      },
    };
  } catch (error) {
    console.error(`[OS:dirFinder] Ошибка чтения "${parentDir}":`, error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Ошибка поиска папки SDE',
    };
  }
}
