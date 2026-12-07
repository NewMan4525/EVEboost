// ./src/OS/modules/getPidFilePath.js
import path from 'node:path';
import { PIDS_DIR } from '@/common/constants/system.js';

/**
 * Формирует безопасный путь к PID-файлу внутри директории PIDS_DIR.
 * Защищает от Path Traversal при передаче некорректного имени.
 *
 * @param {string} name Имя экземпляра или воркера.
 * @returns {string | null} Абсолютный путь к .pid файлу или null при ошибке.
 */
export function getPidFilePath(name) {
    if (typeof name !== 'string' || !name.trim()) return null;

    const safeName = path.basename(name.trim());
    const targetPath = path.resolve(PIDS_DIR, `${safeName}.pid`);
    const resolvedDir = path.resolve(PIDS_DIR);

    if (!targetPath.startsWith(`${resolvedDir}${path.sep}`)) {
        return null;
    }

    return targetPath;
}
