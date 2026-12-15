// ./src/OS/fileCreate.js
import fs from 'node:fs/promises';
import path from 'node:path';

/**
 * Проверяет корректность целевого пути и защиту от записи в asar-архив.
 *
 * @param {unknown} filePath - Путь к создаваемому файлу.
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
 * Создает файл по указанному пути (включая недостающие родительские директории).
 * При ошибке не выбрасывает исключение, логирует причину и возвращает false.
 *
 * @param {string} filePath - Абсолютный или относительный путь к файлу.
 * @param {string | Uint8Array} [content=''] - Содержимое файла.
 * @param {{ encoding?: BufferEncoding, overwrite?: boolean }} [options={}] - Опции записи.
 * @returns {Promise<boolean>} true при успешном создании файла, иначе false.
 */
export async function fileCreate(filePath, content = '', options = {}) {
  if (!isValidTargetPath(filePath)) {
    console.error(
      '[OS:fileCreate] Некорректный или запрещенный путь:',
      filePath,
    );
    return false;
  }

  const { encoding = 'utf8', overwrite = true } = options;

  try {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    const flag = overwrite ? 'w' : 'wx';
    await fs.writeFile(filePath, content, { encoding, flag });
    return true;
  } catch (error) {
    console.error(
      `[OS:fileCreate] Ошибка создания файла "${filePath}":`,
      error,
    );
    return false;
  }
}
