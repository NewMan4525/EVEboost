// ./src/OS/ramCleaner.js
import os from 'node:os';
import { BYTES_IN_MB } from '@/common/constants/system.js';
import { logger } from '@scripts/logger.js';
import { executeStandbyPurge } from './modules/executeStandbyPurge.js';

/**
 * Очищает системный кэш оперативной памяти Windows (Standby List) и запускает сборку мусора V8.
 *
 * @param {boolean} [silent=false] Отключить запись результата в проектный логгер.
 * @returns {Promise<boolean>} true при успешной очистке памяти, false при ошибке или нехватке прав.
 */
export async function ramCleaner(silent = false) {
    const freeBefore = os.freemem();
    const success = await executeStandbyPurge();

    if (typeof global.gc === 'function') {
        global.gc();
    }

    if (!silent) {
        if (success) {
            const freeAfter = os.freemem();
            const freedMb = Math.max(
                0,
                Math.round((freeAfter - freeBefore) / BYTES_IN_MB),
            );
            logger('cleanRAM', `${freedMb}mb`);
        } else {
            logger('cleanRAM', 'err');
        }
    }

    return success;
}
