// ./src/backEnd/modules/sdeLibraryBuilder.js
import path from 'node:path';
import { fileChecker } from '@/OS/fileChecker.js';
import { fileCreate } from '@/OS/fileCreate.js';
import { fileReader } from '@/OS/fileReader.js';
import { parseJsonObject } from '@/backEnd/jsonValidator.js';
import { isNonEmptyString } from '@/common/helpers.js';

const LIB_MANIFEST_FILE = 'sde-libs.json';

/**
 * Проверяет наличие скомпилированных библиотек под указанный номер сборки SDE.
 *
 * @param {string} workDir - Рабочая папка (%AppData%\eveboost).
 * @param {number} expectedBuild - Ожидаемый номер сборки SDE.
 * @returns {Promise<boolean>} true, если библиотеки актуальны; иначе false.
 */
export async function checkSdeLibrariesValid(workDir, expectedBuild) {
  if (!isNonEmptyString(workDir) || expectedBuild <= 0) {
    return false;
  }

  const manifestPath = path.join(workDir, LIB_MANIFEST_FILE);
  if (!(await fileChecker(manifestPath))) {
    return false;
  }

  const readRes = await fileReader(manifestPath);
  if (!readRes.ok) return false;

  const parsed = parseJsonObject(readRes.data);
  return parsed.ok && parsed.data.buildNumber === expectedBuild;
}

/**
 * Пересобирает библиотеки под указанный номер сборки статических данных.
 *
 * @param {string} workDir - Рабочая папка (%AppData%\eveboost).
 * @param {string} sdeDirPath - Путь к распакованной папке eve-online-static-data-...
 * @param {number} buildNumber - Номер сборки SDE.
 * @returns {Promise<{ ok: true, data: number } | { ok: false, error: string }>} Итог сборки.
 */
export async function rebuildSdeLibraries(workDir, sdeDirPath, buildNumber) {
  try {
    // Точка расширения для компиляции jsonl -> прикладных библиотек
    const manifestPath = path.join(workDir, LIB_MANIFEST_FILE);
    const content = JSON.stringify(
      {
        buildNumber,
        sourceDir: path.basename(sdeDirPath),
        builtAt: new Date().toISOString(),
      },
      null,
      2,
    );

    const saved = await fileCreate(manifestPath, content);
    if (!saved) {
      return {
        ok: false,
        error: 'Не удалось сохранить манифест библиотек SDE',
      };
    }

    return { ok: true, data: buildNumber };
  } catch (error) {
    console.error('[sdeLibraryBuilder] Ошибка пересборки библиотек:', error);
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : 'Сбой сборки библиотек SDE',
    };
  }
}
