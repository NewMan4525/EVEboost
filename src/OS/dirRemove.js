// ./src/OS/dirRemove.js
import fs from 'node:fs/promises';
import path from 'node:path';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Проверяет корректность пути директории, запрещает операции внутри asar-архива
 * и блокирует случайное удаление корневого диска/файловой системы.
 *
 * @param {unknown} dirPath - Путь к директории.
 * @returns {boolean} true, если путь валиден и безопасен для удаления.
 */
function isSafeDirPath(dirPath) {
  if (!isNonEmptyString(dirPath)) {
    return false;
  }

  const normalized = path.normalize(dirPath);
  if (normalized.toLowerCase().includes('.asar')) {
    return false;
  }

  const parsed = path.parse(normalized);
  return parsed.root !== normalized;
}

/**
 * Рекурсивно удаляет директорию со всем содержимым (если она существует).
 *
 * @param {string} dirPath - Абсолютный путь к директории.
 * @returns {Promise<boolean>} true при успехе, false при ошибке.
 */
export async function dirRemove(dirPath) {
  if (!isSafeDirPath(dirPath)) {
    console.error(
      '[OS:dirRemove] Некорректный или опасный путь директории:',
      dirPath,
    );
    return false;
  }

  try {
    await fs.rm(dirPath, { recursive: true, force: true });
    return true;
  } catch (error) {
    console.error(
      `[OS:dirRemove] Ошибка удаления директории "${dirPath}":`,
      error,
    );
    return false;
  }
}
