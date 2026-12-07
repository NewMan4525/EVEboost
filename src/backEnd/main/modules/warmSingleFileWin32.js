// ./src/backEnd/main/modules/warmSingleFileWin32.js
import fs from 'node:fs';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { mbToBytes } from '@/common/helpers.js';

const FILE_FLAG_SEQUENTIAL_SCAN = 0x08000000;
const MIN_CHUNK_MB = 1;
const MAX_CHUNK_MB = 64;
const DEFAULT_CHUNK_MB = 8;

const preloadCfg = DEFAULT_SETTINGS.preload ?? {};
const safeChunkMb = Math.max(
    MIN_CHUNK_MB,
    Math.min(MAX_CHUNK_MB, Number(preloadCfg.chunkSizeMb) || DEFAULT_CHUNK_MB),
);
const CHUNK_SIZE = mbToBytes(safeChunkMb);
const READ_BUF = Buffer.allocUnsafe(CHUNK_SIZE);

/**
 * Прогревает один файл в системный файловый кэш Windows (Standby List)
 * путём последовательного чтения чанками через встроенный node:fs.
 *
 * @param {string} filePath Абсолютный путь к файлу ресурсов.
 * @returns {number} Количество прочитанных байт или 0 при ошибке.
 */
export function warmSingleFileWin32(filePath) {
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
