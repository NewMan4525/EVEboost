// ./src/backEnd/main/preloader.js
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { mbToBytes } from '@/common/helpers.js';
import { getUserSettings } from '@/common/userSettings.js';
import { preloadSingleDict } from './modules/preloadSingleDict.js';

const STARTUP_DICTS = ['ships', 'modules', 'docks'];
const DEFAULT_STARTUP_BUDGET_MB = 8192;

/**
 * Выполняет стартовую предзагрузку базовых словарей ресурсов в RAM
 * в рамках выделенного пользователем лимита памяти.
 *
 * @returns {Promise<boolean>} true, если успешно загружен хотя бы один словарь; false при полной ошибке.
 */
export async function runInitialPreload() {
    const settings = await getUserSettings();
    const budgetMb =
        settings.preload?.startupRamBudgetMb ??
        DEFAULT_SETTINGS.preload?.startupRamBudgetMb ??
        DEFAULT_STARTUP_BUDGET_MB;

    let remainingBudget = mbToBytes(budgetMb);
    let anyLoaded = false;

    for (const dict of STARTUP_DICTS) {
        const { loaded, usedBytes } = await preloadSingleDict(
            dict,
            remainingBudget,
        );
        remainingBudget = Math.max(0, remainingBudget - usedBytes);
        if (loaded) {
            anyLoaded = true;
        }
    }

    return anyLoaded;
}
