// ./src/OS/coreManager.js
import os from 'node:os';
import { execFileSync, spawn } from 'node:child_process';
import { USER_SETTINGS } from '../common/userSettings.js';
import { logger } from '../../scripts/logger.js';

const BOOST_PROCS = [
    'node.exe',
    'electron.exe',
    'eveboost.exe',
    'cmd.exe',
    'powershell.exe',
    'conhost.exe',
    'windowsterminal.exe',
];

const IGNORE_PROCS = [
    'system',
    'registry',
    'smss.exe',
    'csrss.exe',
    'wininit.exe',
    'services.exe',
    'lsass.exe',
    'dwm.exe',
    'audiodg.exe',
    'idle',
];

let workerProcess = null;

/**
 * Определяет количество физических ядер процессора в Windows через WMI/CIM.
 *
 * @returns {number} Количество физических ядер.
 */
function getPhysicalCoreCount() {
    const logicalCount = os.cpus().length;
    if (process.platform !== 'win32') return logicalCount;

    try {
        const output = execFileSync(
            'powershell.exe',
            [
                '-NoProfile',
                '-NonInteractive',
                '-Command',
                '(Get-CimInstance Win32_Processor | Measure-Object -Property NumberOfCores -Sum).Sum',
            ],
            { encoding: 'utf8', windowsHide: true },
        ).trim();

        const phys = Number.parseInt(output, 10);
        return Number.isFinite(phys) && phys > 0 ? phys : logicalCount;
    } catch (err) {
        console.error(
            '[coreManager]',
            `Не удалось определить физические ядра: ${err.message}`,
        );
        return logicalCount;
    }
}

/**
 * Вычисляет битовые маски логических потоков для клиента EVE, системных утилит и фоновых задач.
 *
 * @param {number} logCount Общее число логических потоков.
 * @param {number} physCount Число физических ядер.
 * @param {object} cpuCfg Настройки CPU из USER_SETTINGS.
 * @returns {{ maskAll: bigint, maskEveSingle: bigint, maskEveMulti: bigint, maskBoost: bigint }}
 */
function buildAffinityMasks(logCount, physCount, cpuCfg) {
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
