// ./src/OS/modules/isProcessAlive.js
import { execFileSync } from 'node:child_process';
import { ALLOWED_WORKER_EXES } from '@/common/constants/system.js';

/**
 * Проверяет, жив ли процесс с указанным PID и принадлежит ли он нашему приложению.
 *
 * @param {number | null} pid Идентификатор процесса.
 * @returns {boolean} true, если процесс активен.
 */
export function isProcessAlive(pid) {
    if (!Number.isInteger(pid) || pid <= 0) return false;

    try {
        process.kill(pid, 0);
        if (process.platform !== 'win32') return true;

        const out = execFileSync(
            'tasklist.exe',
            ['/FI', `PID eq ${pid}`, '/NH', '/FO', 'CSV'],
            { windowsHide: true, encoding: 'utf8' },
        );

        const lowerOut = out.toLowerCase();
        for (const exeName of ALLOWED_WORKER_EXES) {
            if (lowerOut.includes(`"${exeName}"`)) return true;
        }
        return false;
    } catch {
        return false;
    }
}
