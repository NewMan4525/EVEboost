// ./src/OS/modules/resolveDiskProfile.js
import {
    BUS_TYPE_NVME,
    DEFAULT_CONCURRENCY,
    MEDIA_TYPE_HDD,
    MEDIA_TYPE_SSD,
} from '@/common/constants/system.js';

/**
 * Определяет профиль накопителя и оптимальное число потоков по данным MSFT_Disk.
 *
 * @param {object} disk - Данные диска от PowerShell.
 * @returns {{ name: string, type: string, concurrency: number }} Профиль диска.
 */
export function resolveDiskProfile(disk) {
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
