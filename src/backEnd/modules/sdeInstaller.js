// ./src/backEnd/modules/sdeInstaller.js
import path from 'node:path';
import { dirCreate } from '@/OS/dirCreate.js';
import { dirRemove } from '@/OS/dirRemove.js';
import { fileDelete } from '@/OS/fileDelete.js';
import { extractZipArchive } from '@/OS/zipExtractor.js';
import { saveUserSettings } from '@/backEnd/modules/settingsStorage.js';
import {
  checkSdeLibrariesValid,
  rebuildSdeLibraries,
} from '@/backEnd/modules/sdeLibraryBuilder.js';
import { SDE_STORAGE } from '@/common/constants/esiConstants.js';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';
import { sendToMainWindow } from '@/electron/window.js';

/**
 * Устанавливает распакованный архив SDE в рабочую папку и обновляет библиотеки и настройки.
 *
 * @param {{
 *   workDir: string,
 *   tempZipPath: string,
 *   oldSdeDirPath?: string | null,
 *   buildNumber: number,
 *   etag: string,
 *   settings: Record<string, any>
 * }} params - Параметры установки.
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог.
 */
export async function installSdeRelease(params) {
  const { workDir, tempZipPath, oldSdeDirPath, buildNumber, etag, settings } =
    params;
  const targetDirName = `${SDE_STORAGE.DIR_PREFIX}${buildNumber}${SDE_STORAGE.DIR_SUFFIX}`;
  const targetDirPath = path.join(workDir, targetDirName);

  try {
    sendToMainWindow(IPC_CHANNELS.SDE_STATUS_UPDATE, {
      text: `Распаковка SDE (${targetDirName})...`,
    });

    if (oldSdeDirPath && !(await dirRemove(oldSdeDirPath))) {
      return {
        ok: false,
        error: 'Не удалось удалить устаревшую папку SDE',
      };
    }

    if (!(await dirCreate(targetDirPath))) {
      return {
        ok: false,
        error: `Не удалось создать папку ${targetDirName}`,
      };
    }

    const extractRes = await extractZipArchive(tempZipPath, targetDirPath);
    if (!extractRes.ok) return extractRes;

    const libsValid = await checkSdeLibrariesValid(workDir, buildNumber);
    if (!libsValid) {
      const rebuildRes = await rebuildSdeLibraries(
        workDir,
        targetDirPath,
        buildNumber,
      );
      if (!rebuildRes.ok) return rebuildRes;
    }

    const updatedSettings = structuredClone(settings);
    updatedSettings.sde = { etag, buildNumber };
    const saveRes = await saveUserSettings(updatedSettings);

    sendToMainWindow(IPC_CHANNELS.SDE_STATUS_UPDATE, {
      text: `SDE (сборка ${buildNumber}) успешно установлен`,
    });

    return saveRes.ok ? saveRes : { ok: true, data: updatedSettings };
  } finally {
    await fileDelete(tempZipPath);
  }
}
