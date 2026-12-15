// ./src/backEnd/modules/settingsStorage.js
import path from 'node:path';
import { fileChecker } from '@/OS/fileChecker.js';
import { fileDelete } from '@/OS/fileDelete.js';
import { fileReader } from '@/OS/fileReader.js';
import { parseJsonObject } from '@/backEnd/jsonValidator.js';
import { validateUserSettings } from '@/backEnd/modules/settingsValidator.js';
import {
  resolveWorkspaceFilePaths,
  writeSettingsFile,
} from '@/backEnd/modules/workspaceFiles.js';
import { EVE_ONLINE } from '@/common/constants/gameConstants.js';
import { createDefaultSettings } from '@/common/constants/defaultSettings.js';
import { getWorkDirPath } from '@/common/modules/appState.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Возвращает стандартный путь к лаунчеру EVE Online, если файл существует на диске.
 *
 * @returns {Promise<string>} Полный путь к exe лаунчера или пустая строка.
 */
async function resolveDefaultEveLauncherPath() {
  const localAppData = process.env.LOCALAPPDATA;
  if (!isNonEmptyString(localAppData)) {
    return '';
  }

  const candidatePath = path.join(localAppData, EVE_ONLINE.LAUNCHER_REL_PATH);
  return (await fileChecker(candidatePath)) ? candidatePath : '';
}

/**
 * Формирует объект настроек по умолчанию с автоопределением пути к лаунчеру EVE.
 *
 * @returns {Promise<Record<string, any>>} Объект дефолтных настроек.
 */
export async function buildInitialDefaultSettings() {
  const defaults = createDefaultSettings();
  defaults.system.eveFolderPath = await resolveDefaultEveLauncherPath();
  return defaults;
}

/**
 * Читает и валидирует файл settings.json с диска.
 *
 * @param {string} settingsPath - Путь к файлу settings.json.
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог чтения.
 */
export async function readAndValidateSettings(settingsPath) {
  const readResult = await fileReader(settingsPath);
  if (!readResult.ok) {
    return { ok: false, error: readResult.error };
  }

  const parsedResult = parseJsonObject(readResult.data);
  if (!parsedResult.ok) {
    return { ok: false, error: parsedResult.error };
  }

  return validateUserSettings(parsedResult.data);
}

/**
 * Валидирует, удаляет устаревший settings.json (при наличии) и создаёт новый файл настроек.
 *
 * @param {Record<string, any>} candidate - Объект настроек для сохранения.
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог записи.
 */
export async function saveUserSettings(candidate) {
  const validation = validateUserSettings(candidate);
  if (!validation.ok) {
    return { ok: false, error: validation.error };
  }

  const workDir = getWorkDirPath();
  if (!isNonEmptyString(workDir)) {
    return { ok: false, error: 'Рабочая директория не инициализирована' };
  }

  const { settingsPath } = resolveWorkspaceFilePaths(workDir);
  if (await fileChecker(settingsPath)) {
    await fileDelete(settingsPath);
  }

  return await writeSettingsFile(settingsPath, validation.data);
}
