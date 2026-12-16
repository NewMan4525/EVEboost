// ./src/OS/charsFinder.js
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { EVE_SETTINGS_PATHS } from '@/common/constants/appConstants.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Возвращает базовый путь %LOCALAPPDATA%\CCP\EVE.
 *
 * @returns {string} Путь к корневой папке настроек CCP EVE.
 */
function getDefaultEveLocalDir() {
  const localAppData = isNonEmptyString(process.env.LOCALAPPDATA)
    ? process.env.LOCALAPPDATA
    : path.join(os.homedir(), 'AppData', 'Local');

  return path.join(localAppData, ...EVE_SETTINGS_PATHS.LOCAL_APP_SUBDIRS);
}

/**
 * Читает директорию безопасным образом, возвращая пустой массив при ошибке.
 *
 * @param {string} dirPath - Путь к директории.
 * @returns {Promise<import('node:fs').Dirent[]>} Список элементов директории.
 */
async function safeReadDir(dirPath) {
  try {
    return await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }
}

/**
 * Извлекает ID персонажей из файлов core_char_<id>.dat внутри папки профиля.
 *
 * @param {string} profileDir - Путь к папке settings_*.
 * @param {Set<number>} resultIds - Накопитель уникальных ID.
 * @returns {Promise<void>}
 */
async function collectIdsFromProfile(profileDir, resultIds) {
  const entries = await safeReadDir(profileDir);

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const match = entry.name.match(EVE_SETTINGS_PATHS.CORE_CHAR_FILE_REGEX);
    const charId = match ? Number(match[1]) : 0;
    if (Number.isInteger(charId) && charId > 0) {
      resultIds.add(charId);
    }
  }
}

/**
 * Сканирует все папки профилей settings_* внутри указанной установки клиента.
 *
 * @param {string} installDir - Путь к папке *_tranquility.
 * @param {Set<number>} resultIds - Накопитель уникальных ID.
 * @returns {Promise<void>}
 */
async function scanInstallDirectory(installDir, resultIds) {
  const entries = await safeReadDir(installDir);

  for (const entry of entries) {
    if (
      entry.isDirectory() &&
      entry.name
        .toLowerCase()
        .startsWith(EVE_SETTINGS_PATHS.PROFILE_DIR_PREFIX.toLowerCase())
    ) {
      await collectIdsFromProfile(path.join(installDir, entry.name), resultIds);
    }
  }
}

/**
 * Находит стандартную папку установки *_tranquility в %LOCALAPPDATA%\CCP\EVE.
 *
 * @returns {Promise<string>} Путь к найденной папке или корню CCP\EVE.
 */
export async function detectDefaultEveSettingsPath() {
  const rootDir = getDefaultEveLocalDir();
  const entries = await safeReadDir(rootDir);
  const tqDir = entries.find(
    (entry) =>
      entry.isDirectory() &&
      entry.name.toLowerCase().endsWith(EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX),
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

    if (baseName.endsWith(EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX)) {
      await scanInstallDirectory(targetPath, uniqueIds);
      return { ok: true, data: [...uniqueIds] };
    }

    const rootEntries = await safeReadDir(targetPath);
    for (const entry of rootEntries) {
      if (
        entry.isDirectory() &&
        entry.name.toLowerCase().endsWith(EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX)
      ) {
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
