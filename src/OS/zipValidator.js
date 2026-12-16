// ./src/OS/zipValidator.js
import yauzl from 'yauzl';
import { fileChecker } from '@/OS/fileChecker.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Проверяет целостность ZIP-архива (чтение оглавления и наличие файлов).
 *
 * @param {string} zipPath - Абсолютный путь к ZIP-архиву.
 * @returns {Promise<boolean>} true, если архив валиден и не пуст; иначе false.
 */
export async function validateZipIntegrity(zipPath) {
  if (!isNonEmptyString(zipPath) || !(await fileChecker(zipPath))) {
    return false;
  }

  return new Promise((resolve) => {
    yauzl.open(zipPath, { lazyEntries: true }, (openErr, zipFile) => {
      if (openErr || !zipFile) {
        console.error(
          `[OS:zipValidator] Архив повреждён "${zipPath}":`,
          openErr,
        );
        resolve(false);
        return;
      }

      const isValid = zipFile.entryCount > 0;
      zipFile.close();
      resolve(isValid);
    });
  });
}
