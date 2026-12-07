// ./src/backEnd/mainProcess/preloader.js
import { buildPathsList } from './lineMaker.js';
import { loadFilesToRam } from './textureRunner.js';
import { USER_SETTINGS } from '../../common/userSettings.js';
import { mbToBytes, elapsedMs } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

const STARTUP_DICTS = ['ships', 'modules', 'docks'];
const DEFAULT_STARTUP_BUDGET_MB = 8192;
const BYTES_IN_MB = 1048576;

/**
 * Предзагружает в оперативную память файлы одного словаря в пределах доступного бюджета.
 *
 * @param {string} dict Имя словаря ресурсов (например, 'ships').
 * @param {number} remainingBudget Остаток бюджета памяти в байтах.
 * @returns {Promise<{ loaded: boolean, usedBytes: number }>} Результат загрузки и объём занятой памяти.
 */
async function preloadSingleDict(dict, remainingBudget) {
    const startTime = performance.now();
    const paths = buildPathsList([{ dict }]);

    if (!paths || paths.length === 0 || remainingBudget <= 0) {
        logger(`preload ${dict}`, 'err');
        return { loaded: false, usedBytes: 0 };
    }

    try {
        const { totalBytes, loadedCount } = await loadFilesToRam(paths, {
            maxBytes: remainingBudget,
        });

        if (loadedCount > 0) {
            const volMb = Math.round(totalBytes / BYTES_IN_MB);
            logger(
                `preload ${dict}`,
                `[${volMb}mb] ${loadedCount} [${elapsedMs(startTime, 0)}ms]`,
            );
            return { loaded: true, usedBytes: totalBytes };
        }

        logger(`preload ${dict}`, 'err');
        return { loaded: false, usedBytes: 0 };
    } catch (err) {
        logger(`preload ${dict}`, 'err');
        console.error(
            '[preloader]',
            `Ошибка предзагрузки словаря "${dict}": ${err.message}`,
        );
        return { loaded: false, usedBytes: 0 };
    }
}

/**
 * Выполняет стартовую предзагрузку базовых словарей ресурсов в RAM
 * в рамках выделенного пользователем лимита памяти.
 *
 * @returns {Promise<boolean>} true, если успешно загружен хотя бы один словарь; false при полной ошибке.
 */
export async function runInitialPreload() {
    const budgetMb =
        USER_SETTINGS.preload?.startupRamBudgetMb ?? DEFAULT_STARTUP_BUDGET_MB;
    let remainingBudget = mbToBytes(budgetMb);
    let anyLoaded = false;

    for (const dict of STARTUP_DICTS) {
        const { loaded, usedBytes } = await preloadSingleDict(
            dict,
            remainingBudget,
        );
        remainingBudget = Math.max(0, remainingBudget - usedBytes);
        if (loaded) {
            anyLoaded = true;
        }
    }

    return anyLoaded;
}
