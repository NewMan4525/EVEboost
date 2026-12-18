// ./src/backEnd/workspaceFiles.js
import path from 'node:path';
import { fileCreate } from '@/OS/fileCreate.js';
import { fileDelete } from '@/OS/fileDelete.js';
import { WORKSPACE_FILES } from '@/common/constants/appConstants.js';

/**
 * Возвращает абсолютные пути ко всем служебным файлам в рабочей директории.
 *
 * @param {string} workDir - Путь к рабочей директории.
 * @returns {{
 *   appStatePath: string,
 *   pidsListPath: string,
 *   settingsPath: string,
 *   tokensPath: string
 * }} Объект путей.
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
 * Последовательно удаляет переданный список служебных файлов рабочей директории.
 *
 * @param {string[]} filePaths - Список путей к файлам.
 * @returns {Promise<boolean>} True, если все файлы успешно удалены или отсутствовали.
 */
export async function removeWorkspaceFiles(filePaths) {
  let allDeleted = true;

  for (const filePath of filePaths) {
    const deleted = await fileDelete(filePath);
    if (!deleted) {
      allDeleted = false;
    }
  }

  return allDeleted;
}

/**
 * Создаёт свежий файл appState.json с текущим PID и статусом прав администратора.
 *
 * @param {string} appStatePath - Путь к файлу appState.json.
 * @param {{ pid: number, isAdmin: boolean }} statePayload - Данные состояния запуска.
 * @returns {Promise<{
 *   ok: true,
 *   data: { pid: number, isAdmin: boolean, startedAt: string }
 * } | { ok: false, error: string }>} Результат записи.
 */
export async function writeFreshAppState(appStatePath, statePayload) {
  const data = {
    pid: statePayload.pid,
    isAdmin: Boolean(statePayload.isAdmin),
    startedAt: new Date().toISOString(),
  };

  const content = `${JSON.stringify(data, null, 2)}\n`;
  const created = await fileCreate(appStatePath, content, {
    overwrite: true,
  });

  if (!created) {
    return { ok: false, error: 'Не удалось записать файл appState.json' };
  }

  return { ok: true, data };
}

/**
 * Сериализует и записывает пользовательские настройки в settings.json.
 *
 * @param {string} settingsPath - Путь к файлу settings.json.
 * @param {Record<string, unknown>} settings - Объект настроек.
 * @returns {Promise<{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }>} Результат записи.
 */
export async function writeSettingsFile(settingsPath, settings) {
  const content = `${JSON.stringify(settings, null, 2)}\n`;
  const created = await fileCreate(settingsPath, content, {
    overwrite: true,
  });

  if (!created) {
    return { ok: false, error: 'Не удалось сохранить файл settings.json' };
  }

  return { ok: true, data: settings };
}
