// ./src/backEnd/adminState.js
import { app } from 'electron';
import { hasAdminRights, relaunchElevated } from '@/OS/adminChecker.js';
import { setIsAdmin } from '@/common/modules/appState.js';

/**
 * Выполняет стартовую проверку прав администратора и запрашивает перезапуск через UAC при их отсутствии.
 *
 * @returns {Promise<{ ok: boolean, data: { isAdmin: boolean, shouldQuit: boolean } }>} Итог проверки.
 */
export async function resolveAdminStartup() {
  try {
    const checkResult = await hasAdminRights();

    if (checkResult.ok && checkResult.data === true) {
      setIsAdmin(true);
      return { ok: true, data: { isAdmin: true, shouldQuit: false } };
    }

    // В dev-режиме (npm start) перезапуск electron.exe оторвет процесс от webpack dev-server
    if (!app.isPackaged) {
      setIsAdmin(false);
      return { ok: true, data: { isAdmin: false, shouldQuit: false } };
    }

    const elevateResult = await relaunchElevated(
      process.execPath,
      process.argv.slice(1),
    );

    if (elevateResult.ok && elevateResult.data?.launched) {
      return { ok: true, data: { isAdmin: false, shouldQuit: true } };
    }

    setIsAdmin(false);
    return { ok: true, data: { isAdmin: false, shouldQuit: false } };
  } catch (error) {
    console.error(
      '[adminState] Ошибка при разрешении прав администратора:',
      error,
    );
    setIsAdmin(false);
    return { ok: true, data: { isAdmin: false, shouldQuit: false } };
  }
}
