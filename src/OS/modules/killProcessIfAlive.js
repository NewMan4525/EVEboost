// ./src/OS/modules/killProcessIfAlive.js
import { isProcessAlive } from './isProcessAlive.js';

/**
 * Завершает процесс с указанным PID, если он активен и не является текущим процессом.
 *
 * @param {number | null} pid Идентификатор процесса.
 * @returns {boolean} true, если сигнал завершения успешно отправлен.
 */
export function killProcessIfAlive(pid) {
    if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid) return false;

    if (isProcessAlive(pid)) {
        try {
            process.kill(pid, 'SIGTERM');
            return true;
        } catch (err) {
            console.error(
                '[killProcessIfAlive]',
                `Не удалось завершить процесс PID ${pid}: ${err.message}`,
            );
        }
    }
    return false;
}
