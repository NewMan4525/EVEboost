// ./src/common/constants.js
export const APP_NAME = 'EVEboost';
export const FIRST_RUN_FILE_NAME = 'first_run.json';

export const DEFAULT_SETTINGS = Object.freeze({
    preload: {
        maxRamBudgetMb: 5120,
        startupRamBudgetMb: 2560,
        batchSize: 64,
        batchPauseMs: 1,
        chunkSizeMb: 8,
    },
    location: {
        pollIntervalMs: 2500,
        settleDelayMs: 5000,
    },
    cpu: {
        pollIntervalMs: 5000,
        minPhysicalCores: 4,
        singleClientCores: 2,
        multiClientCores: 3,
    },
    system: {
        autoLaunchEve: true,
        esiTimeoutMs: 10000,
        duplicateExitDelayMs: 1500,
        eveFolderPath: '',
    },
    logging: {
        enabled: true,
        fileName: 'eveboost.log',
        maxSizeMb: 5,
    },
});
