// ./src/backEnd/main/modules/policyDataCache.js
import { loadV8 } from '@/backEnd/helpersBackEnd.js';

let cachedSystemMap = null;

/**
 * Возвращает карту солнечных систем minMap с ленивой загрузкой с диска.
 *
 * @returns {Map<string, object>} Карта систем.
 */
export function getSystemMap() {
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
export function getLiveEvents() {
    return loadV8('liveEvents', {
        sansha: new Set(),
        insurgency: new Set(),
    });
}
