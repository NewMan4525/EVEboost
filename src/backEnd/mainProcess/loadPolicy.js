// ./src/backEnd/mainProcess/loadPolicy.js
import os from 'node:os';
import { watchLocation } from './locationChecker.js';
import { loadV8 } from '../helpersBackEnd.js';
import { syncSystemWindow } from './subLoader.js';
import { logger } from '../../../scripts/logger.js';

const GLOBAL_SPACE_CATEGORIES = Object.freeze([
    { dict: 'permanents' },
    { dict: 'docks' },
]);

let cachedSystemMap = null;

/**
 * Понижает приоритет текущего процесса до Below Normal средствами node:os (без koffi).
 */
function applyWorkerPriority() {
    try {
        os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
    } catch (err) {
        console.error(
            '[loadPolicy]',
            `Не удалось понизить приоритет процесса: ${err.message}`,
        );
    }
}

/**
 * Возвращает карту солнечных систем minMap с ленивой загрузкой с диска.
 *
 * @returns {Map<string, object>} Карта систем.
 */
function getSystemMap() {
    if (!cachedSystemMap || cachedSystemMap.size === 0) {
        cachedSystemMap = loadV8('minMap', new Map());
    }
    return cachedSystemMap;
}

/**
 * Сбрасывает кэш карты систем (вызывается после пересборки minMap).
 */
export function reloadPolicyMaps() {
    cachedSystemMap = null;
}

/**
 * Загружает актуальные данные о вторжениях и инсургенциях из liveEvents.
 *
 * @returns {{ sansha: Set<string>, insurgency: Set<string> }} Активные события.
 */
function getLiveEvents() {
    return loadV8('liveEvents', {
        sansha: new Set(),
        insurgency: new Set(),
    });
}

/**
 * Формирует список категорий ресурсов для одной солнечной системы.
 *
 * @param {string} sysName Название системы.
 * @param {{ sansha: Set<string>, insurgency: Set<string> }} live Активные события.
 * @returns {Array<{ dict: string, codes: string[] }>} Категории ресурсов системы.
 */
function getCategoriesForSingleSystem(sysName, live) {
    const info = getSystemMap().get(sysName);
    if (!info) return [];

    const categories = [];

    if (info.stations) {
        categories.push({ dict: 'stations', codes: info.stations });
    }
    if (info.gates) {
        categories.push({ dict: 'gates', codes: info.gates });
    }
    if (info.sentry) {
        categories.push({ dict: 'sentryGuns', codes: info.sentry });
    }
    if (info.landmarks) {
        categories.push({ dict: 'landmarks', codes: info.landmarks });
    }

    const specialKeys = [];
    if (info.pirateNpc === 'rogueDrones') specialKeys.push('rogueDrones');
    if (info.fw) specialKeys.push('fw_structures');
    if (live.sansha?.has(sysName) || live.insurgency?.has(sysName) || info.fw) {
        specialKeys.push('incursion_insurgency');
    }
    if (info.invasionSide === 'triglavian' || info.pirateNpc === 'triglavian') {
        specialKeys.push('triglavian_structures');
    }
    if (info.invasionSide === 'edencom') {
        specialKeys.push('edencom_structures');
    }

    if (specialKeys.length > 0) {
        categories.push({ dict: 'specials', codes: specialKeys });
    }

    return categories;
}

/**
 * Строит окно предзагрузки для текущей системы и всех её непосредственных соседей.
 *
 * @param {string} curSys Название текущей солнечной системы.
 * @returns {{ windowBuckets: Map<string, Array<object>>, activeDicts: string[] }} Карта систем и активных словарей.
 */
export function buildSystemWindow(curSys) {
    if (typeof curSys !== 'string' || !curSys.trim()) {
        return { windowBuckets: new Map(), activeDicts: [] };
    }

    const currentInfo = getSystemMap().get(curSys);
    if (!currentInfo) {
        return { windowBuckets: new Map(), activeDicts: [] };
    }

    const live = getLiveEvents();
    const scope = new Set([curSys, ...(currentInfo.neighbors ?? [])]);
    const windowBuckets = new Map();
    const activeDicts = new Set(['docks', 'permanents']);

    for (const sysName of scope) {
        const cats = getCategoriesForSingleSystem(sysName, live);
        windowBuckets.set(sysName, cats);
        for (const c of cats) {
            activeDicts.add(c.dict);
        }
    }

    return { windowBuckets, activeDicts: [...activeDicts] };
}

/**
 * Обработчик смены солнечной системы игрока.
 *
 * @param {string} curSys Название новой солнечной системы.
 */
async function onSystemDetected(curSys) {
    const { windowBuckets, activeDicts } = buildSystemWindow(curSys);

    if (windowBuckets.size === 0) {
        logger('sysToLoad', 'err');
        logger('asetsToLoad', 'err');
        return;
    }

    logger('sysToLoad', [...windowBuckets.keys()].join(','));
    logger('asetsToLoad', activeDicts.join(', '));

    await syncSystemWindow(windowBuckets, GLOBAL_SPACE_CATEGORIES);
}

/**
 * Запускает отслеживание локации игрока и динамическую политику подгрузки ресурсов.
 *
 * @returns {Promise<boolean>} true после штатного завершения наблюдения, false при ошибке.
 */
export async function startLoadPolicy() {
    applyWorkerPriority();
    logger('start loadPolicy', `pid ${process.pid}`);

    try {
        await watchLocation(onSystemDetected);
        return true;
    } catch (err) {
        console.error(
            '[loadPolicy]',
            `Ошибка в цикле политики загрузки: ${err.message}`,
        );
        return false;
    }
}
