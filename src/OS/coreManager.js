// ./src/OS/coreManager.js
import os from 'node:os';
import { getUserSettings } from '@/common/userSettings.js';
import { logger } from '@scripts/logger.js';
import { getPhysicalCoreCount } from './modules/getPhysicalCoreCount.js';
import { buildAffinityMasks } from './modules/buildAffinityMasks.js';

/**
 * Рассчитывает актуальную конфигурацию ядер и битовых масок CPU на основе настроек пользователя.
 *
 * @returns {Promise<{ logCount: number, physCount: number, masks: { maskAll: bigint, maskEveSingle: bigint, maskEveMulti: bigint, maskBoost: bigint } }>}
 */
export async function getCpuAffinityConfig() {
    const settings = await getUserSettings();
    const logCount = os.cpus().length;
    const physCount = getPhysicalCoreCount();
    const masks = buildAffinityMasks(logCount, physCount, settings.cpu);

    logger('cpu affinity', `cores=${physCount}/${logCount}`);
    return { logCount, physCount, masks };
}
