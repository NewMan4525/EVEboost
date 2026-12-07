// ./src/OS/boostStopper.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as sleep } from 'node:timers/promises';
import { ensureAdmin } from './adminChecker.js';
import { stopAllWorkers } from './pidManager.js';
import { ramCleaner } from './ramCleaner.js';
import { logger } from '../../scripts/logger.js';

const execFileAsync = promisify(execFile);

const RESET_AFFINITY_CS = `
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;

public static class AffinityResetter {
    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool GetProcessAffinityMask(IntPtr hProcess, out UIntPtr lpProcessAffinityMask, out UIntPtr lpSystemAffinityMask);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool SetProcessAffinityMask(IntPtr hProcess, UIntPtr dwProcessAffinityMask);

    public static void ResetAll() {
        foreach (Process proc in Process.GetProcesses()) {
            try {
                if (proc.Id <= 4) continue;
                IntPtr handle = proc.Handle;
                UIntPtr procMask;
                UIntPtr sysMask;
                if (GetProcessAffinityMask(handle, out procMask, out sysMask)) {
                    if (sysMask != UIntPtr.Zero && procMask != sysMask) {
                        SetProcessAffinityMask(handle, sysMask);
                    }
                }
            } catch {
                // Системные или защищённые процессы пропускаем
            } finally {
                proc.Dispose();
            }
        }
    }
}
`;

/**
 * Сбрасывает привязку к ядрам (CPU Affinity) для всех пользовательских процессов
 * обратно к системной маске по умолчанию через WinAPI (без koffi).
 *
 * @returns {Promise<boolean>} true при успешном сбросе, false при ошибке.
 */
async function resetAllProcessAffinity() {
    if (process.platform !== 'win32') return true;

    const psScript = `Add-Type -TypeDefinition @'\n${RESET_AFFINITY_CS}\n'@; [AffinityResetter]::ResetAll()`;

    try {
        await execFileAsync(
            'powershell.exe',
            [
                '-NoProfile',
                '-NonInteractive',
                '-WindowStyle',
                'Hidden',
                '-Command',
                psScript,
            ],
            { windowsHide: true },
        );
        return true;
    } catch (err) {
        console.error(
            '[boostStopper]',
            `Ошибка сброса CPU Affinity: ${err.message}`,
        );
        return false;
    }
}
