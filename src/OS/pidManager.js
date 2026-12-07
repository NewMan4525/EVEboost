// ./src/OS/pidManager.js
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT_DIR } from '../common/helpers.js';
import { readPidFile } from '../backEnd/helpersBackEnd.js';

const PIDS_DIR = path.join(ROOT_DIR, '.pids');
const CURRENT_EXE_NAME = path.basename(process.execPath).toLowerCase();
const ALLOWED_WORKER_EXES = new Set([
    'node.exe',
    'powershell.exe',
    CURRENT_EXE_NAME,
]);

/**
 * Формирует безопасный путь к PID-файлу внутри директории PIDS_DIR.
 * Защищает от Path Traversal при передаче некорректного имени.
 *
 * @param {string} name Имя экземпляра или воркера.
 * @returns {string | null} Абсолютный путь к .pid файлу или null при ошибке.
 */
function getPidFilePath(name) {
    if (typeof name !== 'string' || !name.trim()) return null;

    const safeName = path.basename(name.trim());
    const targetPath = path.resolve(PIDS_DIR, `${safeName}.pid`);
    const resolvedDir = path.resolve(PIDS_DIR);

    if (!targetPath.startsWith(`${resolvedDir}${path.sep}`)) {
        return null;
    }

    return targetPath;
}

/**
 * Проверяет, жив ли процесс с указанным PID и принадлежит ли он нашему приложению.
 *
 * @param {number | null} pid Идентификатор процесса.
 * @returns {boolean} true, если процесс активен.
 */
function isProcessAlive(pid) {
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

/**
 * Завершает процесс с указанным PID, если он активен и не является текущим процессом.
 *
 * @param {number | null} pid Идентификатор процесса.
 * @returns {boolean} true, если сигнал завершения успешно отправлен.
 */
function killProcessIfAlive(pid) {
    if (!Number.isInteger(pid) || pid <= 0 || pid === process.pid) return false;

    if (isProcessAlive(pid)) {
        try {
            process.kill(pid, 'SIGTERM');
            return true;
        } catch (err) {
            console.error(
                '[pidManager]',
                `Не удалось завершить процесс PID ${pid}: ${err.message}`,
            );
        }
    }
    return false;
}

/**
 * Регистрирует удаление PID-файла при штатном завершении текущего процесса.
 *
 * @param {string} pidFile Путь к PID-файлу.
 */
function attachCleanup(pidFile) {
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
