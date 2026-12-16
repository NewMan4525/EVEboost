// ./src/backEnd/modules/workspaceFiles.js
import path from 'node:path';
import { WORKSPACE_FILES } from '@/common/constants/appConstants.js';
import { createDefaultAppState } from '@/common/constants/defaultSettings.js';
import { fileCreate } from '@/OS/fileCreate.js';
import { fileDelete } from '@/OS/fileDelete.js';

/**
 * Возвращает абсолютные пути к рабочим файлам приложения в заданной директории.
 *
 * @param {string} workDir - Абсолютный путь к рабочей директории.
 * @returns {{ appStatePath: string, pidsListPath: string, settingsPath: string, tokensPath: string }}
 */
export function resolveWorkspaceFilePaths(workDir) {
  return {
    appStatePath: path.join(workDir, WORKSPACE_FILES.APP_STATE),
    pidsListPath: path.join(workDir, WORKSPACE_FILES.PIDS_LIST),
    settingsPath: path.join(workDir, WORKSPACE_FILES.SETTINGS),
    tokensPath: path.join(workDir, WORKSPACE_FILES.TOKENS),
  };
}

/**
 * Удаляет остаточные или временные файлы из рабочей директории.
 *
 * @param {string[]} filePaths - Список путей для удаления.
 * @returns {Promise<boolean>} true, если все файлы успешно удалены или отсутствовали.
 */
export async function removeWorkspaceFiles(filePaths) {
  const results = await Promise.all(
    filePaths.map((targetPath) => fileDelete(targetPath)),
  );
  return results.every(Boolean);
}

/**
 * Создаёт или перезаписывает appState.json актуальными данными запуска.
 *
 * @param {string} appStatePath - Путь к appState.json.
 * @param {{ pid: number, isAdmin: boolean }} params - Параметры запуска.
 * @returns {Promise<{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }>} Итог записи.
 */
export async function writeFreshAppState(appStatePath, params) {
  const freshState = createDefaultAppState(params);
  const serialized = JSON.stringify(freshState, null, 2);
  const created = await fileCreate(appStatePath, serialized, {
    overwrite: true,
  });

  if (!created) {
    return { ok: false, error: 'Не удалось записать appState.json' };
  }

  return { ok: true, data: freshState };
}

/**
 * Записывает конфигурацию настроек в settings.json.
 *
 * @param {string} settingsPath - Путь к файлу settings.json.
 * @param {Record<string, any>} settings - Объект настроек.
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог записи.
 */
export async function writeSettingsFile(settingsPath, settings) {
  const serialized = JSON.stringify(settings, null, 2);
  const created = await fileCreate(settingsPath, serialized, {
    overwrite: true,
  });

  if (!created) {
    return { ok: false, error: 'Не удалось записать settings.json' };
  }

  return { ok: true, data: settings };
}
