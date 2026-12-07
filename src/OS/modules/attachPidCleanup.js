// ./src/OS/modules/attachPidCleanup.js
import fs from 'node:fs';
import { readPidFile } from '@/backEnd/helpersBackEnd.js';

/**
 * Регистрирует удаление PID-файла при штатном завершении текущего процесса.
 *
 * @param {string} pidFile Путь к PID-файлу.
 */
export function attachPidCleanup(pidFile) {
    process.once('exit', () => {
        if (readPidFile(pidFile) === process.pid) {
            try {
                fs.unlinkSync(pidFile);
            } catch {
                // Игнорируем ошибку при завершении процесса
            }
        }
    });
}
