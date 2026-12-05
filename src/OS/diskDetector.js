// ./src/OS/diskDetector.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import path from 'node:path';

const execFileAsync = promisify(execFile);

const POWERSHELL_EXE =
    'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
const PS_TIMEOUT_MS = 5000;

// Константы Windows Storage Management API (MSFT_Disk)
const BUS_TYPE_NVME = 17;
const MEDIA_TYPE_HDD = 3;
const MEDIA_TYPE_SSD = 4;

const DEFAULT_CONCURRENCY = 8;

/**
 * Извлекает валидную букву логического диска (A–Z) из файлового пути.
 *
 * @param {string} targetPath - Целевой путь на диске.
 * @returns {string | null} Заглавная буква диска или null, если извлечь не удалось.
 */
function extractDriveLetter(targetPath) {
    if (typeof targetPath !== 'string' || !targetPath.trim()) {
        return null;
    }

    const parsedRoot = path.parse(path.resolve(targetPath)).root;
    const driveLetter = parsedRoot.replace(/[^a-zA-Z]/g, '').toUpperCase();

    return /^[A-Z]$/.test(driveLetter) ? driveLetter : null;
}

/**
 * Запрашивает характеристики физического диска через PowerShell Storage API.
 *
 * @param {string} driveLetter - Буква диска (один символ A–Z).
 * @returns {Promise<object | null>} Объект с параметрами диска или null при ошибке.
 */
async function queryDiskInfo(driveLetter) {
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
    // Если раздел расположен на массиве дисков (например, Storage Spaces), берем первый
    return Array.isArray(parsed) ? (parsed[0] ?? null) : parsed;
}

/**
 * Определяет профиль накопителя и оптимальное число потоков по данным MSFT_Disk.
 *
 * @param {object} disk - Данные диска от PowerShell.
 * @returns {{ name: string, type: string, concurrency: number }} Профиль диска.
 */
function resolveDiskProfile(disk) {
    const name =
        typeof disk.FriendlyName === 'string' && disk.FriendlyName.trim()
            ? disk.FriendlyName.trim()
            : 'Unknown';

    if (disk.BusType === BUS_TYPE_NVME) {
        return { name, type: 'NVMe SSD', concurrency: 32 };
    }

    if (disk.MediaType === MEDIA_TYPE_SSD) {
        return { name, type: 'SATA/USB SSD', concurrency: 12 };
    }

    if (disk.MediaType === MEDIA_TYPE_HDD) {
        return { name, type: 'HDD', concurrency: 2 };
    }

    return { name, type: 'OTHER', concurrency: DEFAULT_CONCURRENCY };
}

/**
 * Определяет тип накопителя по целевому пути и возвращает рекомендуемую
 * степень параллелизма (concurrency) для файловых операций.
 * При невозможности определить диск безопасно возвращает резервный профиль.
 *
 * @param {string} targetPath - Путь к директории или файлу на целевом разделе.
 * @returns {Promise<{ name: string, type: string, concurrency: number }>} Информация о диске и лимит потоков.
 */
export async function getOptimalConcurrency(targetPath) {
    const fallback = {
        name: 'Unknown',
        type: 'FALLBACK',
        concurrency: DEFAULT_CONCURRENCY,
    };

    if (process.platform !== 'win32') {
        return fallback;
    }

    const driveLetter = extractDriveLetter(targetPath);
    if (!driveLetter) {
        return {
            name: 'Unknown',
            type: 'UNKNOWN',
            concurrency: DEFAULT_CONCURRENCY,
        };
    }

    try {
        const disk = await queryDiskInfo(driveLetter);
        if (!disk || typeof disk !== 'object') {
            return fallback;
        }

        return resolveDiskProfile(disk);
    } catch (error) {
        console.warn(
            '[diskDetector]',
            `Не удалось определить тип диска ${driveLetter}: ${error.message}`,
        );
        return fallback;
    }
}
