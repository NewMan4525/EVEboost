// ./src/OS/charsFinder.js
import path from 'node:path';
import { EVE_SETTINGS_PATHS } from '@/common/constants/appConstants.js';
import {
  collectIdsFromProfile,
  getDefaultEveLocalDir,
  isTranquilityDir,
  safeReadDir,
  scanInstallDirectory,
} from '@/OS/modules/charsFinderFunctions.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Находит стандартную папку установки *_tranquility в %LOCALAPPDATA%\CCP\EVE.
 *
 * @returns {Promise<string>} Путь к найденной папке или корню CCP\EVE.
 */
export async function detectDefaultEveSettingsPath() {
  const rootDir = getDefaultEveLocalDir();
  const entries = await safeReadDir(rootDir);
  const tqDir = entries.find(
    (entry) => entry.isDirectory() && isTranquilityDir(entry.name),
  );

  return tqDir ? path.join(rootDir, tqDir.name) : rootDir;
}

/**
 * Собирает уникальные ID всех персонажей EVE Online из локальных профилей настроек.
 *
 * @param {string} [customPath=''] - Путь к профилю, установке или корню CCP\EVE.
 * @returns {Promise<{ ok: true, data: number[] } | { ok: false, error: string }>} Массив ID.
 */
export async function findLocalCharacterIds(customPath = '') {
  try {
    const targetPath = isNonEmptyString(customPath)
      ? path.resolve(customPath.trim())
      : getDefaultEveLocalDir();

    const baseName = path.basename(targetPath).toLowerCase();
    const uniqueIds = new Set();

    if (
      baseName.startsWith(EVE_SETTINGS_PATHS.PROFILE_DIR_PREFIX.toLowerCase())
    ) {
      await collectIdsFromProfile(targetPath, uniqueIds);
      return { ok: true, data: [...uniqueIds] };
    }

    if (isTranquilityDir(baseName)) {
      await scanInstallDirectory(targetPath, uniqueIds);
      return { ok: true, data: [...uniqueIds] };
    }

    const rootEntries = await safeReadDir(targetPath);
    for (const entry of rootEntries) {
      if (entry.isDirectory() && isTranquilityDir(entry.name)) {
        await scanInstallDirectory(
          path.join(targetPath, entry.name),
          uniqueIds,
        );
      }
    }

    return { ok: true, data: [...uniqueIds] };
  } catch (error) {
    console.error('[OS:charsFinder] Ошибка сканирования персонажей:', error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Ошибка поиска персонажей на диске',
    };
  }
}
