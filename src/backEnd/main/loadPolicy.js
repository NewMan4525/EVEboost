// ./src/backEnd/main/loadPolicy.js
import os from 'node:os';
import { logger } from '@scripts/logger.js';
import { watchLocation } from './locationChecker.js';
import { syncSystemWindow } from './subLoader.js';
import { buildSystemWindow } from './modules/buildSystemWindow.js';
import { reloadPolicyMaps } from './modules/policyDataCache.js';

const GLOBAL_SPACE_CATEGORIES = Object.freeze([
    { dict: 'permanents' },
    { dict: 'docks' },
]);

/**
 * Понижает приоритет текущего процесса до Below Normal средствами node:os.
 */
function applyWorkerPriority() {
    try {
        os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (err) {
        console.error(
            '[loadPolicy]',
            `Не удалось понизить приоритет процесса: ${err.message}`,
        );
    }
}

/**
 * Обработчик смены солнечной системы игрока.
 *
 * @param {string} curSys Название новой солнечной системы.
 */
async function onSystemDetected(curSys) {
    const { windowBuckets, activeDicts } = buildSystemWindow(curSys);

    if (windowBuckets.size === 0) {
        logger('sysToLoad', 'err');
        logger('asetsToLoad', 'err');
        return;
    }

    logger('sysToLoad', [...windowBuckets.keys()].join(','));
    logger('asetsToLoad', activeDicts.join(', '));

    await syncSystemWindow(windowBuckets, GLOBAL_SPACE_CATEGORIES);
}

/**
 * Запускает отслеживание локации игрока и динамическую политику подгрузки ресурсов.
 *
 * @returns {Promise<boolean>} true после штатного завершения наблюдения, false при ошибке.
 */
export async function startLoadPolicy() {
    applyWorkerPriority();
    logger('start loadPolicy', `pid ${process.pid}`);

    try {
        await watchLocation(onSystemDetected);
        return true;
    } catch (err) {
        console.error(
            '[loadPolicy]',
            `Ошибка в цикле политики загрузки: ${err.message}`,
        );
        return false;
    }
}

export { buildSystemWindow, reloadPolicyMaps };
