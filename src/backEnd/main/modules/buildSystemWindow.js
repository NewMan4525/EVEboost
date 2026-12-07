// ./src/backEnd/main/modules/buildSystemWindow.js
import { getLiveEvents, getSystemMap } from './policyDataCache.js';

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
