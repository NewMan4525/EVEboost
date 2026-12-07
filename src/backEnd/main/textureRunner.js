// ./src/backEnd/main/textureRunner.js
import { setTimeout as sleep } from 'node:timers/promises';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { mbToBytes } from '@/common/helpers.js';
import { warmSingleFileWin32 } from './modules/warmSingleFileWin32.js';

const preloadCfg = DEFAULT_SETTINGS.preload ?? {};
const DEFAULT_BATCH = Math.max(1, Number(preloadCfg.batchSize) || 32);
const DEFAULT_PAUSE = Math.max(0, Number(preloadCfg.batchPauseMs) ?? 0);
const DEFAULT_MAX_BYTES = mbToBytes(Number(preloadCfg.maxRamBudgetMb) || 16384);

/**
 * Пакетно загружает список файлов в оперативную память с поддержкой
 * лимита бюджета, пауз между батчами и отмены через AbortSignal.
 *
 * @param {string[]} filePaths Массив путей к файлам.
 * @param {object} [options={}] Параметры пакетной загрузки.
 * @param {number} [options.batchSize] Размер одного пакета файлов.
 * @param {number} [options.pauseMs] Пауза между пакетами в миллисекундах.
 * @param {number} [options.maxBytes] Максимальный бюджет памяти в байтах.
 * @param {AbortSignal | null} [options.signal] Сигнал прерывания загрузки.
 * @param {Set<string> | null} [options.warmedSet] Опциональный Set для фиксации прогретых путей.
 * @param {Map<string, number> | null} [options.warmedMap] Опциональный Map для фиксации размеров файлов.
 * @returns {Promise<{ totalBytes: number, loadedCount: number, aborted: boolean }>} Итоговая статистика загрузки.
 */
export async function loadFilesToRam(filePaths, options = {}) {
    if (!Array.isArray(filePaths) || filePaths.length === 0) {
        return { totalBytes: 0, loadedCount: 0, aborted: false };
    }

    const {
        batchSize = DEFAULT_BATCH,
        pauseMs = DEFAULT_PAUSE,
        maxBytes = DEFAULT_MAX_BYTES,
        signal = null,
        warmedSet = null,
        warmedMap = null,
    } = options;

    let totalBytes = 0;
    let loadedCount = 0;
    let aborted = false;

    for (let i = 0; i < filePaths.length; i += batchSize) {
        if (signal?.aborted || totalBytes >= maxBytes) {
            aborted = Boolean(signal?.aborted);
            break;
        }

        const sliceEnd = Math.min(i + batchSize, filePaths.length);
        for (let j = i; j < sliceEnd; j++) {
            const filePath = filePaths[j];
            const bytes = warmSingleFileWin32(filePath);

            if (bytes > 0) {
                totalBytes += bytes;
                loadedCount++;
                warmedSet?.add(filePath);
                warmedMap?.set(filePath, bytes);
            }
        }

        if (sliceEnd < filePaths.length) {
            await sleep(pauseMs);
        }
    }

    return { totalBytes, loadedCount, aborted };
}
