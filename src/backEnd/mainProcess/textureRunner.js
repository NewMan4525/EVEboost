// ./src/backEnd/mainProcess/textureRunner.js
import fs from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { USER_SETTINGS } from '../../common/userSettings.js';
import { mbToBytes } from '../../common/helpers.js';

const FILE_FLAG_SEQUENTIAL_SCAN = 0x08000000;
const MIN_CHUNK_MB = 1;
const MAX_CHUNK_MB = 64;
const DEFAULT_CHUNK_MB = 8;

const preloadCfg = USER_SETTINGS.preload ?? {};
const safeChunkMb = Math.max(
    MIN_CHUNK_MB,
    Math.min(MAX_CHUNK_MB, Number(preloadCfg.chunkSizeMb) || DEFAULT_CHUNK_MB),
);
const CHUNK_SIZE = mbToBytes(safeChunkMb);
const READ_BUF = Buffer.allocUnsafe(CHUNK_SIZE);

const DEFAULT_BATCH = Math.max(1, Number(preloadCfg.batchSize) || 32);
const DEFAULT_PAUSE = Math.max(0, Number(preloadCfg.batchPauseMs) ?? 0);
const DEFAULT_MAX_BYTES = mbToBytes(Number(preloadCfg.maxRamBudgetMb) || 16384);

/**
 * Прогревает один файл в системный файловый кэш Windows (Standby List)
 * путём последовательного чтения чанками через встроенный node:fs (без koffi).
 *
 * @param {string} filePath Абсолютный путь к файлу ресурсов.
 * @returns {number} Количество прочитанных байт или 0 при ошибке.
 */
function warmSingleFileWin32(filePath) {
    if (typeof filePath !== 'string' || !filePath) return 0;

    const openFlags =
        process.platform === 'win32'
            ? fs.constants.O_RDONLY | FILE_FLAG_SEQUENTIAL_SCAN
            : fs.constants.O_RDONLY;

    let fd = null;
    let totalFileBytes = 0;

    try {
        fd = fs.openSync(filePath, openFlags);

        while (true) {
            const bytesRead = fs.readSync(fd, READ_BUF, 0, CHUNK_SIZE, null);
            if (bytesRead === 0) break;
            totalFileBytes += bytesRead;
        }
    } catch {
        return 0;
    } finally {
        if (fd !== null) {
            try {
                fs.closeSync(fd);
            } catch {
                // Игнорируем ошибку закрытия дескриптора
            }
        }
    }

    return totalFileBytes;
}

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
