// ./src/backEnd/workspaceState.js
import { fileChecker } from '@/OS/fileChecker.js';
import {
  removeWorkspaceFiles,
  writeFreshAppState,
} from '@/backEnd/workspaceFiles.js';
import {
  ensureWorkspaceDir,
  getWorkspacePaths,
  inspectExistingAppState,
} from '@/backEnd/modules/workspaceStateFunctions.js';
import {
  getIsAdmin,
  setWorkDirPath,
  setRuntimeState,
} from '@/common/modules/appState.js';

/**
 * Инициализирует рабочую директорию, валидирует или пересоздаёт appState.json
 * и синхронизирует состояние запуска в памяти.
 *
 * @returns {Promise<{ ok: true, data: { workDir: string, state: Record<string, unknown> } } | { ok: false, error: string }>} Результат инициализации.
 */
export async function initWorkspaceState() {
  try {
    const dirResult = await ensureWorkspaceDir();
    if (!dirResult.ok) {
      return dirResult;
    }

    const workDir = dirResult.data;
    setWorkDirPath(workDir);

    const { appStatePath, pidsListPath } = getWorkspacePaths(workDir);
    const currentPid = process.pid;
    const isAdmin = getIsAdmin();

    if (await fileChecker(appStatePath)) {
      const inspection = await inspectExistingAppState(
        appStatePath,
        currentPid,
      );
      if (inspection.ok) {
        const syncedState = { ...inspection.data, isAdmin };
        setRuntimeState(syncedState);
        return { ok: true, data: { workDir, state: syncedState } };
      }

      await removeWorkspaceFiles([pidsListPath, appStatePath]);
    }

    const writeResult = await writeFreshAppState(appStatePath, {
      pid: currentPid,
      isAdmin,
    });
    if (!writeResult.ok) {
      return writeResult;
    }

    setRuntimeState(writeResult.data);
    return { ok: true, data: { workDir, state: writeResult.data } };
  } catch (error) {
    console.error(
      '[workspaceState] Ошибка инициализации рабочей среды:',
      error,
    );
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Неизвестная ошибка инициализации',
    };
  }
}

/**
 * Очищает временные файлы состояния (appState.json, pidsList.json) при завершении работы.
 *
 * @returns {Promise<boolean>} true при успешной очистке.
 */
export async function cleanupWorkspaceState() {
  try {
    const dirResult = await ensureWorkspaceDir({ createIfMissing: false });
    if (!dirResult.ok) {
      return false;
    }

    const { appStatePath, pidsListPath } = getWorkspacePaths(dirResult.data);
    const cleaned = await removeWorkspaceFiles([appStatePath, pidsListPath]);
    setRuntimeState(null);
    return cleaned;
  } catch (error) {
    console.error('[workspaceState] Ошибка очистки временных файлов:', error);
    return false;
  }
}
