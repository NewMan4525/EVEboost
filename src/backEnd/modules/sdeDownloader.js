// ./src/backEnd/modules/sdeDownloader.js
import path from 'node:path';
import { downloadFile } from '@/OS/fileDownloader.js';
import { fileDelete } from '@/OS/fileDelete.js';
import { validateZipIntegrity } from '@/OS/zipValidator.js';
import { SDE_STORAGE } from '@/common/constants/esiConstants.js';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { IPC_CHANNELS } from '@/common/constants/ipcConstants.js';
import { openSdePromptAndWait, sendToMainWindow } from '@/electron/window.js';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeRetryCount(rawValue) {
  return Number.isInteger(rawValue) && rawValue >= 0
    ? rawValue
    : DEFAULT_SETTINGS.system.countTryLoadZip;
}

async function runAttemptLoop(zipUrl, tempZipPath, maxAttempts, timeoutMs) {
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    sendToMainWindow(IPC_CHANNELS.SDE_STATUS_UPDATE, {
      text: `Скачивание SDE: попытка ${attempt} из ${maxAttempts}...`,
    });

    const downloadRes = await downloadFile(zipUrl, tempZipPath, timeoutMs);
    if (downloadRes.ok && (await validateZipIntegrity(tempZipPath))) {
      return true;
    }

    await fileDelete(tempZipPath);
    if (attempt < maxAttempts) {
      await sleep(SDE_STORAGE.RETRY_DELAY_MS);
    }
  }
  return false;
}

/**
 * Скачивает архив SDE в рабочую папку с повторами и запросом при неудаче.
 *
 * @param {{
 *   workDir: string,
 *   zipUrl: string,
 *   countTryLoadZip?: number,
 *   esiTimeoutMs?: number,
 *   isUpdate?: boolean
 * }} params - Параметры загрузки.
 * @returns {Promise<{ ok: true, data: string } | { ok: false, error: string }>} Путь к ZIP.
 */
export async function downloadSdeArchive(params) {
  const { workDir, zipUrl, isUpdate = false } = params;
  const maxAttempts = normalizeRetryCount(params.countTryLoadZip);
  const baseTimeout =
    params.esiTimeoutMs || DEFAULT_SETTINGS.system.esiTimeoutMs;
  const timeoutMs = baseTimeout * SDE_STORAGE.DOWNLOAD_TIMEOUT_MULTIPLIER;
  const tempZipPath = path.join(workDir, SDE_STORAGE.TEMP_ZIP_NAME);

  const retryMessage = isUpdate
    ? 'Не удалось скачать обновления SDE. Повторить попытку?'
    : 'Не удалось скачать архив SDE. Повторить попытку?';

  while (true) {
    if (await runAttemptLoop(zipUrl, tempZipPath, maxAttempts, timeoutMs)) {
      return { ok: true, data: tempZipPath };
    }

    const decision = await openSdePromptAndWait({
      mode: 'retry',
      message: retryMessage,
    });
    if (decision !== 'accept') {
      return { ok: false, error: 'Пользователь пропустил загрузку SDE' };
    }
  }
}
