// ./src/backEnd/main/modules/preloadSingleDict.js
import { BYTES_IN_MB } from '@/common/constants/system.js';
import { elapsedMs } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import { buildPathsList } from '../lineMaker.js';
import { loadFilesToRam } from '../textureRunner.js';

/**
 * Предзагружает в оперативную память файлы одного словаря в пределах доступного бюджета.
 *
 * @param {string} dict Имя словаря ресурсов (например, 'ships').
 * @param {number} remainingBudget Остаток бюджета памяти в байтах.
 * @returns {Promise<{ loaded: boolean, usedBytes: number }>} Результат загрузки и объём занятой памяти.
 */
export async function preloadSingleDict(dict, remainingBudget) {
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
            '[preloadSingleDict]',
            `Ошибка предзагрузки словаря "${dict}": ${err.message}`,
        );
        return { loaded: false, usedBytes: 0 };
    }
}
