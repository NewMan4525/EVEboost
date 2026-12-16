// ./src/OS/fileDownloader.js
import fs from 'node:fs';
import path from 'node:path';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { dirCreate } from '@/OS/dirCreate.js';
import { fileDelete } from '@/OS/fileDelete.js';
import { isNonEmptyString } from '@/common/helpers.js';

const DEFAULT_TIMEOUT_MS = 30000;

/**
 * Проверяет безопасность целевого пути сохранения файла.
 *
 * @param {unknown} destPath - Путь для сохранения файла.
 * @returns {boolean} true, если путь валиден и не затрагивает .asar.
 */
function isValidDestPath(destPath) {
  if (!isNonEmptyString(destPath)) {
    return false;
  }
  return !path.normalize(destPath).toLowerCase().includes('.asar');
}

/**
 * Скачивает файл по URL на диск потоком с защитой от обрыва и превышения таймаута.
 *
 * @param {string} url - Ссылка на скачиваемый файл.
 * @param {string} destPath - Абсолютный путь сохранения на диске.
 * @param {number} [timeoutMs=30000] - Таймаут запроса в миллисекундах.
 * @returns {Promise<{
 *   ok: true,
 *   data: { filePath: string, bytesWritten: number }
 * } | { ok: false, error: string }>} Результат загрузки.
 */
export async function downloadFile(
  url,
  destPath,
  timeoutMs = DEFAULT_TIMEOUT_MS,
) {
  if (!isNonEmptyString(url) || !isValidDestPath(destPath)) {
    return { ok: false, error: 'Некорректный URL или путь назначения' };
  }

  const resolvedPath = path.resolve(destPath);
  if (!(await dirCreate(path.dirname(resolvedPath)))) {
    return {
      ok: false,
      error: 'Не удалось создать директорию для загрузки',
    };
  }

  try {
    const response = await fetch(url, {
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok || !response.body) {
      return {
        ok: false,
        error: `Ошибка HTTP ${response.status} при скачивании файла`,
      };
    }

    const writeStream = fs.createWriteStream(resolvedPath);
    await pipeline(Readable.fromWeb(response.body), writeStream);

    return {
      ok: true,
      data: {
        filePath: resolvedPath,
        bytesWritten: writeStream.bytesWritten,
      },
    };
  } catch (error) {
    await fileDelete(resolvedPath);
    console.error(`[OS:fileDownloader] Сбой загрузки "${url}":`, error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : 'Ошибка сетевой загрузки',
    };
  }
}
