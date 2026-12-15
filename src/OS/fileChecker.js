// ./src/OS/fileChecker.js
import fs from 'node:fs/promises';

/**
 * Проверяет корректность строкового пути к файлу.
 *
 * @param {unknown} filePath - Проверяемый путь.
 * @returns {boolean} true, если путь является непустой строкой.
 */
function isValidPath(filePath) {
  return typeof filePath === 'string' && filePath.trim().length > 0;
}

/**
 * Проверяет, существует ли объект по указанному пути и является ли он обычным файлом.
 * При отсутствии файла, ошибке доступа или передаче пути к директории возвращает false.
 *
 * @param {string} filePath - Абсолютный или относительный путь к файлу.
 * @returns {Promise<boolean>} true, если файл существует, иначе false.
 */
export async function fileChecker(filePath) {
  if (!isValidPath(filePath)) {
    console.error('[OS:fileChecker] Передан некорректный путь:', filePath);
    return false;
  }

  try {
    const stats = await fs.stat(filePath);
    return stats.isFile();
  } catch (error) {
    if (error?.code !== 'ENOENT') {
      console.error(
        `[OS:fileChecker] Ошибка проверки файла "${filePath}":`,
        error,
      );
    }

    return false;
  }
}
