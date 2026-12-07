// ./src/OS/modules/getPhysicalCoreCount.js
import os from 'node:os';
import { execFileSync } from 'node:child_process';

/**
 * Определяет количество физических ядер процессора в Windows через WMI/CIM.
 *
 * @returns {number} Количество физических ядер.
 */
export function getPhysicalCoreCount() {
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
            '[getPhysicalCoreCount]',
            `Не удалось определить физические ядра: ${err.message}`,
        );
        return logicalCount;
    }
}
