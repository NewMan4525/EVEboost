// ./src/OS/modules/evictSingleFileWin32.js
import fs from 'node:fs';
import { FILE_FLAG_NO_BUFFERING } from '@/common/constants/system.js';

/**
 * Вытесняет отдельный файл из системного кэша страниц Windows путём открытия
 * с флагом FILE_FLAG_NO_BUFFERING через встроенный node:fs.
 *
 * @param {string} filePath Абсолютный путь к файлу ресурсов.
 * @returns {number} Размер вытесненного файла в байтах или 0 при ошибке.
 */
export function evictSingleFileWin32(filePath) {
    if (
        process.platform !== 'win32' ||
        typeof filePath !== 'string' ||
        !filePath
    ) {
        return 0;
    }

    let fd = null;
    try {
        fd = fs.openSync(
            filePath,
            fs.constants.O_RDONLY | FILE_FLAG_NO_BUFFERING,
        );
        const stat = fs.fstatSync(fd);
        return stat.size;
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
}
