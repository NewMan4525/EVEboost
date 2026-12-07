// ./src/OS/diskDetector.js
import { extractDriveLetter } from './modules/extractDriveLetter.js';
import { queryDiskInfo } from './modules/queryDiskInfo.js';
import {
    DEFAULT_CONCURRENCY,
    resolveDiskProfile,
} from './modules/resolveDiskProfile.js';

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
