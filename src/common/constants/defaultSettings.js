// ./src/common/constants/defaultSettings.js

/**
 * Создаёт дефолтный объект состояния запуска приложения для appState.json.
 *
 * @param {{ pid?: number, isAdmin?: boolean }} [overrides={}] - Динамические параметры запуска.
 * @returns {{
 *   pid: number,
 *   isAdmin: boolean,
 *   esiServiceIsAvailable: boolean
 * }} Объект начального состояния.
 */
export function createDefaultAppState(overrides = {}) {
    return {
        pid: Number.isInteger(overrides.pid) ? overrides.pid : 0,
        isAdmin: Boolean(overrides.isAdmin),
        esiServiceIsAvailable: false,
    };
}

export const DEFAULT_SETTINGS = Object.freeze({
    preload: Object.freeze({
        maxRamBudgetMb: 5120,
        startupRamBudgetMb: 2560,
        batchSize: 64,
        batchPauseMs: 1,
        chunkSizeMb: 8,
    }),
    location: Object.freeze({
        pollIntervalMs: 2500,
        settleDelayMs: 5000,
    }),
    cpu: Object.freeze({
        pollIntervalMs: 5000,
        minPhysicalCores: 4,
        singleClientCores: 2,
        multiClientCores: 3,
    }),
    system: Object.freeze({
        autoLaunchEve: true,
        autoUpdate: true,
        countTryLoadZip: 3,
        esiTimeoutMs: 10000,
        duplicateExitDelayMs: 1500,
        eveFolderPath: '',
    }),
    logging: Object.freeze({
        enabled: true,
        fileName: 'eveboost.log',
        maxSizeMb: 5,
    }),
});

/**
 * Создаёт изменяемую глубокую копию настроек по умолчанию.
 *
 * @returns {Record<string, any>} Копия DEFAULT_SETTINGS.
 */
export function createDefaultSettings() {
    return structuredClone(DEFAULT_SETTINGS);
}

