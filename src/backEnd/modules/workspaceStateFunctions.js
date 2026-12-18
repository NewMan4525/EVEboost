// ./src/backEnd/modules/workspaceStateFunctions.js
import { getUserDataDir } from '@/electron/appPaths.js';
import { dirCreate } from '@/OS/dirCreate.js';
import { fileReader } from '@/OS/fileReader.js';
import { parseJsonObject, validateAppState } from '@/backEnd/jsonValidator.js';
import { resolveWorkspaceFilePaths } from '@/backEnd/workspaceFiles.js';
import { getWorkDirPath } from '@/common/modules/appState.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Определяет путь к рабочей директории из состояния или Electron appPaths
 * и при необходимости создаёт её на диске.
 *
 * @param {{ createIfMissing?: boolean }} [options={}] - Параметры подготовки директории.
 * @returns {Promise<{ ok: true, data: string } | { ok: false, error: string }>} Результат с путём.
 */
export async function ensureWorkspaceDir({ createIfMissing = true } = {}) {
  let workDir = getWorkDirPath();

  if (!isNonEmptyString(workDir)) {
    const dirResult = getUserDataDir();
    if (!dirResult.ok) {
      return { ok: false, error: dirResult.error };
    }
    workDir = dirResult.data;
  }

  if (createIfMissing && !(await dirCreate(workDir))) {
    return {
      ok: false,
      error: `Не удалось создать рабочую папку: ${workDir}`,
    };
  }

  return { ok: true, data: workDir };
}

/**
 * Возвращает пути к файлам состояния рабочей директории.
 *
 * @param {string} workDir - Путь к рабочей директории.
 * @returns {{ appStatePath: string, pidsListPath: string }} Объект путей.
 */
export function getWorkspacePaths(workDir) {
  return resolveWorkspaceFilePaths(workDir);
}

/**
 * Читает и проверяет существующий appState.json на принадлежность текущему PID.
 *
 * @param {string} appStatePath - Путь к файлу appState.json.
 * @param {number} currentPid - PID текущего процесса.
 * @returns {Promise<{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }>} Итог проверки.
 */
export async function inspectExistingAppState(appStatePath, currentPid) {
  const readResult = await fileReader(appStatePath);
  if (!readResult.ok) {
    return {
      ok: false,
      error: readResult.error || 'Ошибка чтения appState.json',
    };
  }

  const parsedResult = parseJsonObject(readResult.data);
  if (!parsedResult.ok) {
    return {
      ok: false,
      error: parsedResult.error || 'Невалидный JSON в appState.json',
    };
  }

  const validResult = validateAppState(parsedResult.data);
  if (!validResult.ok || validResult.data.pid !== currentPid) {
    return { ok: false, error: 'Несовпадение PID или схемы appState.json' };
  }

  return { ok: true, data: validResult.data };
}
