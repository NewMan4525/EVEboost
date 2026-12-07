// ./src/backEnd/main/locationChecker.js
import { setTimeout as sleep } from 'node:timers/promises';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { logger } from '@scripts/logger.js';
import { readSystemFromChatLog } from './modules/readChatLogSystem.js';
import { readSystemFromGameLog } from './modules/readGameLogSystem.js';

/**
 * Отслеживает смену солнечной системы игрока по Gamelogs и Chatlogs
 * и вызывает обработчик при каждом переходе.
 *
 * @param {(sysName: string) => Promise<void> | void} onSystemDetected Колбэк при смене системы.
 * @param {AbortSignal} [signal] Сигнал остановки цикла наблюдения.
 */
export async function watchLocation(onSystemDetected, signal) {
    if (typeof onSystemDetected !== 'function') return;

    const pollIntervalMs = DEFAULT_SETTINGS.location?.pollIntervalMs ?? 500;
    let lastSystem = null;
    let lastLoggedFile = null;

    while (!signal?.aborted) {
        const { sys: gameSys, fileName } = readSystemFromGameLog();
        if (fileName && fileName !== lastLoggedFile) {
            lastLoggedFile = fileName;
            logger('gameLog', fileName);
        }

        const detectedSys =
            gameSys ?? (lastSystem ? null : readSystemFromChatLog());
        if (detectedSys && detectedSys !== lastSystem) {
            lastSystem = detectedSys;
            await onSystemDetected(detectedSys);
        }

        await sleep(pollIntervalMs);
    }
}
