// ./src/common/resourceList.js

/**
 * Рекурсивно замораживает объект и вложенные структуры конфигурации.
 *
 * @template T
 * @param {T} obj Исходный объект.
 * @returns {Readonly<T>} Неизменяемый объект.
 */
function deepFreeze(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    for (const value of Object.values(obj)) {
        if (
            value &&
            typeof value === 'object' &&
            !(value instanceof Set) &&
            !(value instanceof RegExp)
        ) {
            deepFreeze(value);
        }
    }
    return Object.freeze(obj);
}

/**
 * Конфигурация правил генерации бинарных библиотек ресурсов EVE Online (.v8).
 *
 * @type {Readonly<Record<string, object>>}
 */
export const RESOURCES = deepFreeze({
    ships: {
        outKey: 'ships',
        mode: 'byCategory',
        categories: new Set([6, 32]),
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-SHIPS]',
        logMsg: 'Уникальных корпусов кораблей в ships.v8',
    },

    modules: {
        outKey: 'modules',
        mode: 'byCategoryAndGroupRegex',
        categories: new Set([7]),
        includeGroupRx:
            /Weapon|Turret|Launcher|Projector|Disintegrator|Miner|Harvester|Salvager|Tractor|Bomb|Festival/i,
        excludeGroupRx: /Smart Bomb/i,
        excludeCodeSubstr: 'smartbomb',
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-MOD]',
        logMsg: 'Уникальных моделей модулей в modules.v8',
    },

    docks: {
        outKey: 'docks',
        mode: 'byCategory',
        categories: new Set([65]),
        extraRegexRule: {
            key: 'hangar_interiors',
            rx: /(hangar|dock|station_interior|zarzakh).*(\.red|\.gr2)$/,
        },
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-DOCKS]',
        logMsg: 'Категорий доков и цитаделей в docks.v8',
    },

    permanents: {
        outKey: 'permanents',
        mode: 'byFullTextRegex',
        matchRx: /Acceleration Gate|Customs Office|Planetary Customs/i,
        defaultBucket: 'default',
        format: 'flatList',
        onlyGeoExts: true,
        logTag: '[LIB-PERM]',
        logMsg: 'В permanents.v8 записано файлов',
    },

    stations: {
        outKey: 'stations',
        mode: 'byExternalTypeId',
        esiSourceKey: 'stations',
        targetField: '"typeID"',
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-STATIONS]',
        logMsg: 'Уникальных типов станций в stations.v8',
    },
    gates: {
        outKey: 'gates',
        mode: 'byExternalTypeId',
        esiSourceKey: 'stargates',
        targetField: '"typeID"',
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-GATES]',
        logMsg: 'Уникальных типов гиперворот в gates.v8',
    },

    sentryGuns: {
        outKey: 'sentryGuns',
        mode: 'byFactionRegex',
        baseMatchRx: /Sentry Gun/i,
        allKeys: [
            'caldari',
            'amarr',
            'gallente',
            'minmatar',
            'concord',
            'guristas',
            'angelCartel',
            'bloodRaiders',
            'sansha',
            'serpentis',
        ],
        rules: [
            { key: 'caldari', rx: /Caldari/i },
            { key: 'amarr', rx: /Amarr/i },
            { key: 'gallente', rx: /Gallente|Federation/i },
            { key: 'minmatar', rx: /Minmatar|Republic/i },
            { key: 'concord', rx: /CONCORD/i },
            { key: 'guristas', rx: /Guristas/i },
            { key: 'angelCartel', rx: /Angel/i },
            { key: 'bloodRaiders', rx: /Blood/i },
            { key: 'sansha', rx: /Sansha/i },
            { key: 'serpentis', rx: /Serpentis/i },
        ],
        fallbackToAll: true,
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-SENTRY]',
        logMsg: 'Фракций турелей в sentryGuns.v8',
    },

    landmarks: {
        outKey: 'landmarks',
        mode: 'byGroupIdsOrRegex',
        baseGroupIds: new Set([318, 2055, 4105]),
        groupNameRx: /Monument|Landmark/i,
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-LANDMARKS]',
        logMsg: 'Уникальных моделей памятников в landmarks.v8',
    },

    specials: {
        outKey: 'specials',
        mode: 'byBucketRules',
        excludedCategories: new Set([6, 7, 32]),
        rules: [
            { key: 'rogueDrones', rx: /Rogue Drone/i },
            {
                key: 'fw_structures',
                rx: /Faction Warfare|Capture Point|Bunker|Outpost|Beacon/i,
            },
            {
                key: 'incursion_insurgency',
                rx: /Incursion|Sansha.*Tower|Forward Operating Base|Laundering|Evidence|ORE /i,
            },
            {
                key: 'triglavian_structures',
                rx: /Werpost|Triglavian.*Structure/i,
            },
            {
                key: 'edencom_structures',
                rx: /GunStar|EDENCOM.*Defense/i,
            },
        ],
        format: 'keyValue',
        onlyGeoExts: true,
        logTag: '[LIB-SPEC]',
        logMsg: 'Категорий в specials.v8',
    },
});

/**
 * Настройки файлового хранилища библиотек и путей по умолчанию.
 *
 * @type {Readonly<{ libsFilesExt: string, libsFolderName: string, pathToLocalChat: string }>}
 */
export const FILE_OPTIONS = Object.freeze({
    libsFilesExt: 'v8',
    libsFolderName: 'pathlibs',
    pathToLocalChat: 'C:\\Users\\User\\Documents\\EVE\\logs\\Chatlogs',
});

/**
 * Наборы расширений файлов ресурсов EVE Online для фильтрации индекса.
 *
 * @type {Readonly<{ geometry: Set<string>, hangarMedia: Set<string> }>}
 */
export const FILE_TYPES = Object.freeze({
    geometry: new Set(['.gr2', '.sm_hi', '.geometry', '.black']),
    hangarMedia: new Set(['.red', '.black', '.gr2']),
});
