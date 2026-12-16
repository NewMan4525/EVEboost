// ./src/backEnd/modules/sdeSync.js
import { findSdeDirectory } from '@/OS/dirFinder.js';
import {
  buildSdeZipUrl,
  checkLatestSdeBuild,
} from '@/backEnd/modules/sdeChecker.js';
import { downloadSdeArchive } from '@/backEnd/modules/sdeDownloader.js';
import { installSdeRelease } from '@/backEnd/modules/sdeInstaller.js';
import {
  checkSdeLibrariesValid,
  rebuildSdeLibraries,
} from '@/backEnd/modules/sdeLibraryBuilder.js';
import { SDE_STORAGE } from '@/common/constants/esiConstants.js';
import {
  getWorkDirPath,
  setSdeIsAvailable,
} from '@/common/modules/appState.js';
import { showSystemNotification } from '@/electron/notification.js';
import { openSdePromptAndWait } from '@/electron/window.js';

async function ensureLibrariesForLocalSde(workDir, sdeDir) {
  if (sdeDir.buildNumber <= 0) {
    setSdeIsAvailable(true);
    return;
  }
  const isValid = await checkSdeLibrariesValid(workDir, sdeDir.buildNumber);
  if (!isValid) {
    await rebuildSdeLibraries(workDir, sdeDir.dirPath, sdeDir.buildNumber);
  }
  setSdeIsAvailable(true);
}

async function handleExistingSde(workDir, sdeDir, settings) {
  if (!settings.system.autoUpdate) {
    await ensureLibrariesForLocalSde(workDir, sdeDir);
    return { ok: true, data: settings };
  }

  const currentBuild = sdeDir.buildNumber || settings.sde?.buildNumber || 0;
  const checkRes = await checkLatestSdeBuild({
    etag: settings.sde?.etag ?? '',
    buildNumber: currentBuild,
    timeoutMs: settings.system.esiTimeoutMs,
  });

  if (!checkRes.ok) {
    showSystemNotification(
      'eveboost — проверка SDE',
      'Сервер ESI недоступен. Работаем на локальных статических данных.',
    );
    await ensureLibrariesForLocalSde(workDir, sdeDir);
    return { ok: true, data: settings };
  }

  if (!checkRes.data.hasUpdate && currentBuild > 0) {
    await ensureLibrariesForLocalSde(workDir, sdeDir);
    return { ok: true, data: settings };
  }

  const downloadRes = await downloadSdeArchive({
    workDir,
    zipUrl: checkRes.data.zipUrl,
    countTryLoadZip: settings.system.countTryLoadZip,
    esiTimeoutMs: settings.system.esiTimeoutMs,
    isUpdate: true,
  });

  if (!downloadRes.ok) {
    await ensureLibrariesForLocalSde(workDir, sdeDir);
    return { ok: true, data: settings };
  }

  const installRes = await installSdeRelease({
    workDir,
    tempZipPath: downloadRes.data,
    oldSdeDirPath: sdeDir.dirPath,
    buildNumber: checkRes.data.buildNumber,
    etag: checkRes.data.etag,
    settings,
  });

  setSdeIsAvailable(true);
  return installRes.ok ? installRes : { ok: true, data: settings };
}

async function handleMissingSde(workDir, settings) {
  const decision = await openSdePromptAndWait({
    mode: 'download',
    message: 'Скачать и установить статические данные eve-online-static-data?',
  });

  if (decision !== 'accept') {
    setSdeIsAvailable(false);
    return { ok: true, data: settings };
  }

  const checkRes = await checkLatestSdeBuild({
    timeoutMs: settings.system.esiTimeoutMs,
  });
  const latestBuild = checkRes.ok ? checkRes.data.buildNumber : 0;
  const zipUrl = checkRes.ok
    ? checkRes.data.zipUrl
    : buildSdeZipUrl(latestBuild);

  if (!checkRes.ok || !zipUrl) {
    showSystemNotification(
      'eveboost — ошибка SDE',
      'Не удалось получить номер актуальной сборки SDE. Функции SDE отключены.',
    );
    setSdeIsAvailable(false);
    return { ok: true, data: settings };
  }

  const downloadRes = await downloadSdeArchive({
    workDir,
    zipUrl,
    countTryLoadZip: settings.system.countTryLoadZip,
    esiTimeoutMs: settings.system.esiTimeoutMs,
    isUpdate: false,
  });

  if (!downloadRes.ok) {
    setSdeIsAvailable(false);
    return { ok: true, data: settings };
  }

  const installRes = await installSdeRelease({
    workDir,
    tempZipPath: downloadRes.data,
    oldSdeDirPath: null,
    buildNumber: latestBuild,
    etag: checkRes.data.etag,
    settings,
  });

  setSdeIsAvailable(installRes.ok);
  return installRes.ok ? installRes : { ok: true, data: settings };
}

/**
 * Выполняет 5-й шаг сценария запуска: проверку, загрузку и обновление SDE.
 *
 * @param {Record<string, any>} settings - Актуальные настройки пользователя.
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Итог.
 */
export async function syncStaticData(settings) {
  const workDir = getWorkDirPath();
  const findRes = await findSdeDirectory(
    workDir,
    SDE_STORAGE.DIR_PREFIX,
    SDE_STORAGE.DIR_SUFFIX,
  );

  if (!findRes.ok) {
    setSdeIsAvailable(false);
    return { ok: false, error: findRes.error };
  }

  return findRes.data
    ? await handleExistingSde(workDir, findRes.data, settings)
    : await handleMissingSde(workDir, settings);
}
