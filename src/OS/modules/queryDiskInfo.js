// ./src/OS/modules/queryDiskInfo.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { POWERSHELL_EXE, PS_TIMEOUT_MS } from '@/common/constants/system.js';

const execFileAsync = promisify(execFile);

/**
 * Запрашивает характеристики физического диска через PowerShell Storage API.
 *
 * @param {string} driveLetter - Буква диска (один символ A–Z).
 * @returns {Promise<object | null>} Объект с параметрами диска или null при ошибке.
 */
export async function queryDiskInfo(driveLetter) {
    const psCommand = `Get-Partition -DriveLetter ${driveLetter} | Get-Disk | Select-Object BusType, MediaType, FriendlyName | ConvertTo-Json -Compress`;

    const { stdout } = await execFileAsync(
        POWERSHELL_EXE,
        [
            '-NoProfile',
            '-NonInteractive',
            '-ExecutionPolicy',
            'Bypass',
            '-Command',
            psCommand,
        ],
        {
            windowsHide: true,
            timeout: PS_TIMEOUT_MS,
        },
    );

    if (!stdout || !stdout.trim()) {
        return null;
    }

    const parsed = JSON.parse(stdout);
    return Array.isArray(parsed) ? (parsed[0] ?? null) : parsed;
}
