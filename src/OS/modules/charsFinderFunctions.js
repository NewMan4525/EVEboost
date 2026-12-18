// ./src/OS/modules/charsFinderFunctions.js
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { EVE_SETTINGS_PATHS } from '@/common/constants/appConstants.js';
import { isNonEmptyString, isPositiveInt } from '@/common/helpers.js';

/**
 * Возвращает базовый путь %LOCALAPPDATA%\CCP\EVE.
 *
 * @returns {string} Путь к корневой папке настроек CCP EVE.
 */
export function getDefaultEveLocalDir() {
  const localAppData = isNonEmptyString(process.env.LOCALAPPDATA)
    ? process.env.LOCALAPPDATA
    : path.join(os.homedir(), 'AppData', 'Local');

  return path.join(localAppData, ...EVE_SETTINGS_PATHS.LOCAL_APP_SUBDIRS);
}

/**
 * Проверяет, соответствует ли имя папки установке сервера Tranquility (*_tranquility).
 *
 * @param {string} dirName - Имя директории.
 * @returns {boolean} True, если папка относится к Tranquility.
 */
export function isTranquilityDir(dirName) {
  return dirName.toLowerCase().endsWith(EVE_SETTINGS_PATHS.TRANQUILITY_SUFFIX);
}

/**
 * Читает директорию безопасным образом, возвращая пустой массив при ошибке.
 *
 * @param {string} dirPath - Путь к директории.
 * @returns {Promise<import('node:fs').Dirent[]>} Список элементов директории.
 */
export async function safeReadDir(dirPath) {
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
export async function collectIdsFromProfile(profileDir, resultIds) {
  const entries = await safeReadDir(profileDir);

  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const match = entry.name.match(EVE_SETTINGS_PATHS.CORE_CHAR_FILE_REGEX);
    const charId = match ? Number(match[1]) : 0;
    if (isPositiveInt(charId)) {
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
export async function scanInstallDirectory(installDir, resultIds) {
  const entries = await safeReadDir(installDir);
  const prefix = EVE_SETTINGS_PATHS.PROFILE_DIR_PREFIX.toLowerCase();

  for (const entry of entries) {
    if (entry.isDirectory() && entry.name.toLowerCase().startsWith(prefix)) {
      await collectIdsFromProfile(path.join(installDir, entry.name), resultIds);
    }
  }
}
