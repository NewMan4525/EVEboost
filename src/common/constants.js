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

export const EVE_SSO = {
    CLIENT_ID: 'ВАШ_CLIENT_ID_С_ПОРТАЛА_CCP',
    AUTH_URL: 'https://eveonline.com',
    TOKEN_URL: 'https://eveonline.com',
    JWKS_URL: 'https://eveonline.com',
    ISSUER: 'https://eveonline.com',
    CALLBACK_PORT: 45123,
    CALLBACK_PATH: '/callback',
    REDIRECT_URI: 'http://127.0.0',
    DEFAULT_SCOPES: ['publicData'],
    AUTH_TIMEOUT_MS: 180000,
};

// ./src/common/minMapSetMaps.js

/**
 * Соответствие ID фракций EVE Online ключам из resourceList.js.
 *
 * @type {Map<number, string>}
 */
export const FACTION_KEYS = new Map([
    [500001, 'caldari'],
    [500002, 'minmatar'],
    [500003, 'amarr'],
    [500004, 'gallente'],
    [500007, 'ammatar'],
    [500008, 'khanid'],
    [500010, 'guristas'],
    [500011, 'angelCartel'],
    [500012, 'bloodRaiders'],
    [500014, 'ore'],
    [500015, 'thukker'],
    [500016, 'servantSisters'],
    [500017, 'society'],
    [500018, 'mordu'],
    [500019, 'sansha'],
    [500020, 'serpentis'],
    [500026, 'triglavian'],
    [500027, 'edencom'],
]);

/**
 * Регионы постоянного Faction Warfare (без учёта динамических интервенций).
 *
 * @type {Map<number, string>}
 */
export const FW_REGIONS = new Map([
    [10000069, 'caldari'], // Black Rise
    [10000033, 'caldari'], // The Citadel
    [10000064, 'gallente'], // Essence
    [10000068, 'gallente'], // Verge Vendor
    [10000048, 'gallente'], // Placid
    [10000030, 'minmatar'], // Heimatar
    [10000042, 'minmatar'], // Metropolis
    [10000028, 'minmatar'], // Molden Heath
    [10000036, 'amarr'], // Devoid
    [10000038, 'amarr'], // The Bleak Lands
]);

/**
 * Основные пиратские фракции по ID регионов EVE Online.
 *
 * @type {Map<number, string>}
 */
export const REGION_PIRATES = new Map([
    [10000002, 'guristas'],
    [10000003, 'guristas'],
    [10000010, 'guristas'],
    [10000015, 'guristas'],
    [10000016, 'guristas'],
    [10000018, 'guristas'],
    [10000023, 'guristas'],
    [10000033, 'guristas'],
    [10000035, 'guristas'],
    [10000045, 'guristas'],
    [10000055, 'guristas'],
    [10000069, 'guristas'],

    [10000022, 'sansha'],
    [10000031, 'sansha'],
    [10000037, 'sansha'],
    [10000039, 'sansha'],
    [10000043, 'sansha'],
    [10000050, 'sansha'],
    [10000056, 'sansha'],
    [10000059, 'sansha'],
    [10000061, 'sansha'],

    [10000001, 'bloodRaiders'],
    [10000020, 'bloodRaiders'],
    [10000036, 'bloodRaiders'],
    [10000038, 'bloodRaiders'],
    [10000047, 'bloodRaiders'],
    [10000052, 'bloodRaiders'],
    [10000054, 'bloodRaiders'],
    [10000065, 'bloodRaiders'],

    [10000005, 'angelCartel'],
    [10000006, 'angelCartel'],
    [10000008, 'angelCartel'],
    [10000009, 'angelCartel'],
    [10000011, 'angelCartel'],
    [10000012, 'angelCartel'],
    [10000014, 'angelCartel'],
    [10000025, 'angelCartel'],
    [10000028, 'angelCartel'],
    [10000030, 'angelCartel'],
    [10000042, 'angelCartel'],
    [10000066, 'angelCartel'],

    [10000032, 'serpentis'],
    [10000041, 'serpentis'],
    [10000044, 'serpentis'],
    [10000048, 'serpentis'],
    [10000049, 'serpentis'],
    [10000051, 'serpentis'],
    [10000058, 'serpentis'],
    [10000060, 'serpentis'],
    [10000064, 'serpentis'],
    [10000068, 'serpentis'],

    [10000007, 'rogueDrones'],
    [10000013, 'rogueDrones'],
    [10000017, 'rogueDrones'],
    [10000019, 'rogueDrones'],
    [10000021, 'rogueDrones'],
    [10000027, 'rogueDrones'],
    [10000029, 'rogueDrones'],
    [10000034, 'rogueDrones'],
    [10000040, 'rogueDrones'],
    [10000046, 'rogueDrones'],
    [10000053, 'rogueDrones'],
    [10000062, 'rogueDrones'],
]);
