// ./src/OS/pidManager.js
import fs from 'node:fs';
import path from 'node:path';
import { PIDS_DIR } from '@/common/constants/system.js';
import { readPidFile } from '@/backEnd/helpersBackEnd.js';
import { getPidFilePath } from './modules/getPidFilePath.js';
import { killProcessIfAlive } from './modules/killProcessIfAlive.js';
import { attachPidCleanup } from './modules/attachPidCleanup.js';

/**
 * Регистрирует PID-файл для процесса/воркера, завершая предыдущий экземпляр при наличии.
 *
 * @param {string} name Имя экземпляра или воркера.
 * @param {number} [pid=process.pid] Идентификатор процесса.
 * @returns {boolean} true при успешной регистрации.
 */
export function registerPid(name, pid = process.pid) {
    const pidFile = getPidFilePath(name);
    if (!pidFile || !Number.isInteger(pid) || pid <= 0) return false;

    try {
        fs.mkdirSync(PIDS_DIR, { recursive: true });
        const existingPid = readPidFile(pidFile);
        if (existingPid && existingPid !== pid) {
            killProcessIfAlive(existingPid);
        }

        fs.writeFileSync(pidFile, String(pid), 'utf8');
        if (pid === process.pid) {
            attachPidCleanup(pidFile);
        }
        return true;
    } catch (err) {
        console.error(
            '[pidManager]',
            `Ошибка регистрации PID ${name}: ${err.message}`,
        );
        return false;
    }
}

/**
 * Останавливает все зарегистрированные фоновые воркеры и удаляет их PID-файлы.
 *
 * @returns {boolean} true при успешной остановке всех воркеров.
 */
export function stopAllWorkers() {
    if (!fs.existsSync(PIDS_DIR)) return true;

    try {
        const files = fs
            .readdirSync(PIDS_DIR)
            .filter((f) => f.endsWith('.pid'));
        for (const file of files) {
            const fullPath = path.join(PIDS_DIR, file);
            const pid = readPidFile(fullPath);
            killProcessIfAlive(pid);
            fs.unlinkSync(fullPath);
        }
        return true;
    } catch (err) {
        console.error(
            '[pidManager]',
            `Ошибка остановки воркеров: ${err.message}`,
        );
        return false;
    }
}
