// ./src/backEnd/modules/workspaceState.js
import { getUserDataDir } from '@/electron/appPaths.js';
import { dirCreate } from '@/OS/dirCreate.js';
import { fileChecker } from '@/OS/fileChecker.js';
import { fileReader } from '@/OS/fileReader.js';
import { parseJsonObject, validateAppState } from '@/backEnd/jsonValidator.js';
import {
    resolveWorkspaceFilePaths,
    removeWorkspaceFiles,
    writeFreshAppState,
} from '@/backEnd/modules/workspaceFiles.js';
import {
    getIsAdmin,
    getWorkDirPath,
    setWorkDirPath,
    setRuntimeState,
} from '@/common/modules/appState.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Читает и проверяет существующий appState.json на принадлежность текущему процессу.
 *
 * @param {string} appStatePath - Путь к файлу appState.json.
 * @param {number} currentPid - PID текущего процесса.
 * @returns {Promise<{ valid: boolean, state?: Record<string, unknown> }>} Результат проверки.
 */
async function inspectExistingAppState(appStatePath, currentPid) {
    const readResult = await fileReader(appStatePath);
    if (!readResult.ok) {
        return { valid: false };
    }

    const parsedResult = parseJsonObject(readResult.data);
    if (!parsedResult.ok) {
        return { valid: false };
    }

    const validResult = validateAppState(parsedResult.data);
    if (!validResult.ok || validResult.data.pid !== currentPid) {
        return { valid: false };
    }

    return { valid: true, state: validResult.data };
}

/**
 * Определяет рабочую директорию (%AppData%\eveboost), проверяет или создаёт appState.json,
 * очищает битые остатки от предыдущих запусков и сохраняет состояние в памяти.
 *
 * @returns {Promise<{ ok: true, data: { workDir: string, state: Record<string, unknown> } } | { ok: false, error: string }>} Итог инициализации.
 */
export async function initWorkspaceState() {
    try {
        const dirResult = getUserDataDir();
        if (!dirResult.ok) {
            return { ok: false, error: dirResult.error };
        }

        const workDir = dirResult.data;
        if (!(await dirCreate(workDir))) {
            return {
                ok: false,
                error: `Не удалось создать рабочую папку: ${workDir}`,
            };
        }

        setWorkDirPath(workDir);

        const { appStatePath, pidsListPath } =
            resolveWorkspaceFilePaths(workDir);
        const currentPid = process.pid;
        const isAdmin = getIsAdmin();
        const exists = await fileChecker(appStatePath);

        if (exists) {
            const inspection = await inspectExistingAppState(
                appStatePath,
                currentPid,
            );
            if (inspection.valid && inspection.state) {
                const syncedState = { ...inspection.state, isAdmin };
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
            return { ok: false, error: writeResult.error };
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
 * Гарантированно очищает временные файлы (appState.json, pidsList.json) при выходе.
 *
 * @returns {Promise<boolean>} true при успешной очистке.
 */
export async function cleanupWorkspaceState() {
    try {
        let workDir = getWorkDirPath();
        if (!isNonEmptyString(workDir)) {
            const dirResult = getUserDataDir();
            if (!dirResult.ok) {
                return false;
            }
            workDir = dirResult.data;
        }

        const { appStatePath, pidsListPath } =
            resolveWorkspaceFilePaths(workDir);
        const cleaned = await removeWorkspaceFiles([
            appStatePath,
            pidsListPath,
        ]);
        setRuntimeState(null);
        return cleaned;
    } catch (error) {
        console.error(
            '[workspaceState] Ошибка очистки временных файлов:',
            error,
        );
        return false;
    }
}
