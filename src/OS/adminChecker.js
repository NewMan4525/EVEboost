// ./src/OS/adminChecker.js
import { logger } from '@scripts/logger.js';
import { hasAdminRights } from './modules/hasAdminRights.js';
import { relaunchAsAdmin } from './modules/relaunchAsAdmin.js';

/**
 * Проверяет права администратора и при необходимости перезапускает приложение с UAC.
 *
 * @returns {boolean} true — приложение уже работает с правами администратора;
 * false — инициирован перезапуск с правами администратора либо произошла ошибка.
 */
export function ensureAdmin() {
    if (process.platform !== 'win32') {
        return true;
    }

    if (hasAdminRights()) {
        logger('permission', 'ok');
        return true;
    }

    const relaunched = relaunchAsAdmin();
    if (!relaunched) {
        logger('permission', 'err');
    }

    return false;
}
