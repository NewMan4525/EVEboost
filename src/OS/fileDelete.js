// ./src/OS/fileDelete.js
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Проверяет корректность пути и запрещает операции внутри asar-архива.
 *
 * @param {unknown} filePath - Путь к удаляемому файлу.
 * @returns {boolean} Результат валидации пути.
 */
function isValidTargetPath(filePath) {
  if (typeof filePath !== 'string' || filePath.trim().length === 0) {
    return false;
  }

  const normalized = path.normalize(filePath).toLowerCase();
  return !normalized.includes('.asar');
}

/**
 * Удаляет файл по указанному пути.
 * Если файл уже отсутствует (ENOENT), операция считается успешно выполненной.
 *
 * @param {string} filePath - Путь к файлу.
 * @returns {Promise<boolean>} true при успешном удалении или отсутствии файла, иначе false.
 */
export async function fileDelete(filePath) {
  if (!isValidTargetPath(filePath)) {
    console.error(
      '[OS:fileDelete] Некорректный или запрещенный путь:',
      filePath,
    );
    return false;
  }

  try {
    await fs.unlink(filePath);
    return true;
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return true;
    }

    console.error(
      `[OS:fileDelete] Ошибка удаления файла "${filePath}":`,
      error,
    );
    return false;
  }
}
