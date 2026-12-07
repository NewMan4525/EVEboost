// ./src/backEnd/lib/modules/assembleMinMap.js

/**
 * Объединяет собранные справочники в итоговую карту систем Map<systemName, SystemRecord>.
 *
 * @param {object} data Все загруженные справочники по системам.
 * @returns {Map<string, object>} Итоговая карта систем.
 */
export function assembleMinMap({
    sysById,
    sysNeighbors,
    sysStations,
    sysGates,
    sysLandmarks,
}) {
    const minMap = new Map();

    for (const [sysId, s] of sysById) {
        const neighborsSet = sysNeighbors.get(sysId);
        const stationsSet = sysStations.get(sysId);
        const gatesSet = sysGates.get(sysId);
        const landmarksSet = sysLandmarks.get(sysId);

        const sentrySet = new Set();
        if (!s.isWormhole && s.sec > 0 && s.owner) sentrySet.add(s.owner);
        if (
            s.pirateKey &&
            s.pirateKey !== 'rogueDrones' &&
            s.pirateKey !== 'triglavian'
        ) {
            sentrySet.add(s.pirateKey);
        }

        minMap.set(s.name, {
            name: s.name,
            neighbors: neighborsSet?.size > 0 ? [...neighborsSet] : null,
            owner: s.owner,
            stations: stationsSet?.size > 0 ? [...stationsSet] : null,
            gates: gatesSet?.size > 0 ? [...gatesSet] : null,
            sentry: sentrySet?.size > 0 ? [...sentrySet] : null,
            factionNpc: s.owner,
            pirateNpc: s.pirateKey,
            fw: s.fwZone,
            invasionSide: s.invasionSide,
            landmarks: landmarksSet?.size > 0 ? [...landmarksSet] : null,
            sec: s.sec,
        });
    }

    return minMap;
}
