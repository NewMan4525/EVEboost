// ./src/OS/modules/resetAllProcessAffinity.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { RESET_AFFINITY_CS } from '@/common/constants/system.js';

const execFileAsync = promisify(execFile);

/**
 * Сбрасывает привязку к ядрам (CPU Affinity) для всех пользовательских процессов
 * обратно к системной маске по умолчанию через WinAPI.
 *
 * @returns {Promise<boolean>} true при успешном сбросе, false при ошибке.
 */
export async function resetAllProcessAffinity() {
    if (process.platform !== 'win32') return true;

    const psScript = `Add-Type -TypeDefinition @'\n${RESET_AFFINITY_CS}\n'@; [AffinityResetter]::ResetAll()`;

    try {
        await execFileAsync(
            'powershell.exe',
            [
                '-NoProfile',
                '-NonInteractive',
                '-WindowStyle',
                'Hidden',
                '-Command',
                psScript,
            ],
            { windowsHide: true },
        );
        return true;
    } catch (err) {
        console.error(
            '[resetAllProcessAffinity]',
            `Ошибка сброса CPU Affinity: ${err.message}`,
        );
        return false;
    }
}
