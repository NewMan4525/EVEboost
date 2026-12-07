// ./src/OS/modules/buildAffinityMasks.js

/**
 * Вычисляет битовые маски логических потоков для клиента EVE, системных утилит и фоновых задач.
 *
 * @param {number} logCount Общее число логических потоков.
 * @param {number} physCount Число физических ядер.
 * @param {{ singleClientCores: number, multiClientCores: number }} cpuCfg Настройки CPU.
 * @returns {{ maskAll: bigint, maskEveSingle: bigint, maskEveMulti: bigint, maskBoost: bigint }}
 */
export function buildAffinityMasks(logCount, physCount, cpuCfg) {
    const tpc = Math.max(1, Math.floor(logCount / physCount));
    const maskAll = (1n << BigInt(logCount)) - 1n;

    let maskEveSingle = 0n;
    for (
        let t = Math.max(0, logCount - cpuCfg.singleClientCores * tpc);
        t < logCount;
        t++
    ) {
        maskEveSingle |= 1n << BigInt(t);
    }

    let maskEveMulti = 0n;
    for (
        let t = Math.max(tpc, logCount - cpuCfg.multiClientCores * tpc);
        t < logCount;
        t++
    ) {
        maskEveMulti |= 1n << BigInt(t);
    }

    let maskBoost = 0n;
    const boostStart = Math.max(0, logCount - 3 * tpc);
    const boostEnd = Math.max(tpc, logCount - 2 * tpc);
    for (let t = boostStart; t < boostEnd; t++) {
        maskBoost |= 1n << BigInt(t);
    }
    if (maskBoost === 0n) {
        maskBoost = maskAll ^ maskEveSingle;
    }

    return { maskAll, maskEveSingle, maskEveMulti, maskBoost };
}
