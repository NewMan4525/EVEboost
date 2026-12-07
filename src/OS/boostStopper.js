// ./src/OS/boostStopper.js
import { logger } from '@scripts/logger.js';
import { ensureAdmin } from './adminChecker.js';
import { stopAllWorkers } from './pidManager.js';
import { ramCleaner } from './ramCleaner.js';
import { resetAllProcessAffinity } from './modules/resetAllProcessAffinity.js';

/**
 * Останавливает активный режим буста: завершает фоновые воркеры,
 * сбрасывает привязку процессов к ядрам CPU и очищает кэш ОЗУ.
 *
 * @returns {Promise<boolean>} true при успешной остановке всех компонентов.
 */
export async function stopBoost() {
    if (!ensureAdmin()) {
        return false;
    }

    const workersStopped = await stopAllWorkers();
    const affinityReset = await resetAllProcessAffinity();
    const ramCleaned = await ramCleaner();

    const isSuccess = Boolean(workersStopped && affinityReset && ramCleaned);
    logger('boost stop', isSuccess ? 'ok' : 'err');
    return isSuccess;
}
