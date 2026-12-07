// ./src/backEnd/lib/modules/loadLandmarksData.js
import { addToSetMap } from '@/common/helpers.js';
import { queryJsonl } from '../esiSearcher.js';

/**
 * Собирает памятники (Landmarks) и определяет системы вторжений Триглавов / Эденкома.
 *
 * @param {Map<number, string>} graphicCodeById Карта графики.
 * @returns {{ sysLandmarks: Map<number, Set<string>>, trigSystemIds: Set<number>, edencomSystemIds: Set<number> }}
 */
export function loadLandmarksData(graphicCodeById) {
    const sysLandmarks = new Map();
    const trigSystemIds = new Set();
    const edencomSystemIds = new Set();

    queryJsonl('landmarks.jsonl', {
        extractMode: 'json',
        onMatch: (lm) => {
            const sysId = Number(lm.solarSystemID);
            if (Number.isNaN(sysId)) return;

            const code = graphicCodeById.get(Number(lm.graphicID));
            if (code) addToSetMap(sysLandmarks, sysId, code);

            const text = `${lm.name?.en ?? ''} ${lm.description?.en ?? ''}`;
            if (/Triglavian/i.test(text)) {
                trigSystemIds.add(sysId);
            } else if (/EDENCOM/i.test(text)) {
                edencomSystemIds.add(sysId);
            }
        },
    });

    return { sysLandmarks, trigSystemIds, edencomSystemIds };
}
