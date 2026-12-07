// ./src/OS/ramCleaner.js
import os from 'node:os';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { logger } from '../../scripts/logger.js';

const execFileAsync = promisify(execFile);
const BYTES_IN_MB = 1048576;

const PURGE_STANDBY_CS = `
using System;
using System.Diagnostics;
using System.Runtime.InteropServices;

public static class StandbyListPurger {
    private const uint TOKEN_ADJUST_PRIVILEGES = 0x0028;
    private const uint SE_PRIVILEGE_ENABLED = 0x00000002;
    private const int SystemMemoryListInformation = 80;
    private const int MemoryPurgeStandbyList = 4;

    [StructLayout(LayoutKind.Sequential)]
    private struct LUID {
        public uint LowPart;
        public int HighPart;
    }

    [StructLayout(LayoutKind.Sequential)]
    private struct TOKEN_PRIVILEGES {
        public uint PrivilegeCount;
        public LUID Luid;
        public uint Attributes;
    }

    [DllImport("advapi32.dll", SetLastError = true)]
    private static extern bool OpenProcessToken(IntPtr ProcessHandle, uint DesiredAccess, out IntPtr TokenHandle);

    [DllImport("advapi32.dll", SetLastError = true, CharSet = CharSet.Unicode)]
    private static extern bool LookupPrivilegeValue(string lpSystemName, string lpName, out LUID lpLuid);

    [DllImport("advapi32.dll", SetLastError = true)]
    private static extern bool AdjustTokenPrivileges(IntPtr TokenHandle, bool DisableAllPrivileges, ref TOKEN_PRIVILEGES NewState, uint BufferLength, IntPtr PreviousState, IntPtr ReturnLength);

    [DllImport("kernel32.dll", SetLastError = true)]
    private static extern bool CloseHandle(IntPtr hObject);

    [DllImport("ntdll.dll")]
    private static extern int NtSetSystemInformation(int SystemInformationClass, ref int SystemInformation, int SystemInformationLength);

    public static int Purge() {
        IntPtr hToken;
        if (!OpenProcessToken(Process.GetCurrentProcess().Handle, TOKEN_ADJUST_PRIVILEGES, out hToken)) {
            return -1;
        }

        try {
            LUID luid;
            if (!LookupPrivilegeValue(null, "SeProfileSingleProcessPrivilege", out luid)) {
                return -2;
            }

            TOKEN_PRIVILEGES tp = new TOKEN_PRIVILEGES {
                PrivilegeCount = 1,
                Luid = luid,
                Attributes = SE_PRIVILEGE_ENABLED
            };

            if (!AdjustTokenPrivileges(hToken, false, ref tp, 0, IntPtr.Zero, IntPtr.Zero) || Marshal.GetLastWin32Error() != 0) {
                return -3;
            }

            int cmd = MemoryPurgeStandbyList;
            return NtSetSystemInformation(SystemMemoryListInformation, ref cmd, sizeof(int));
        } finally {
            CloseHandle(hToken);
        }
    }
}
`;

/**
 * Выполняет сброс системного Standby List в Windows (требуются права администратора).
 *
 * @returns {Promise<boolean>} true, если NtSetSystemInformation вернул статус 0.
 */
async function executeStandbyPurge() {
    if (process.platform !== 'win32') return false;

    const psCommand = `Add-Type -TypeDefinition @'\n${PURGE_STANDBY_CS}\n'@; [StandbyListPurger]::Purge()`;

    try {
        const { stdout } = await execFileAsync(
            'powershell.exe',
            [
                '-NoProfile',
                '-NonInteractive',
                '-WindowStyle',
                'Hidden',
                '-Command',
                psCommand,
            ],
            { windowsHide: true, encoding: 'utf8' },
        );
        return Number.parseInt(stdout.trim(), 10) === 0;
    } catch (err) {
        console.error(
            '[ramCleaner]',
            `Ошибка вызова очистки Standby List: ${err.message}`,
        );
        return false;
    }
}

/**
 * Очищает системный кэш оперативной памяти Windows (Standby List) и запускает сборку мусора V8.
 *
 * @param {boolean} [silent=false] Отключить запись результата в проектный логгер.
 * @returns {Promise<boolean>} true при успешной очистке памяти, false при ошибке или нехватке прав.
 */
export async function ramCleaner(silent = false) {
    const freeBefore = os.freemem();
    const success = await executeStandbyPurge();

    if (typeof global.gc === 'function') {
        global.gc();
    }

    if (!silent) {
        if (success) {
            const freeAfter = os.freemem();
            const freedMb = Math.max(
                0,
                Math.round((freeAfter - freeBefore) / BYTES_IN_MB),
            );
            logger('cleanRAM', `${freedMb}mb`);
        } else {
            logger('cleanRAM', 'err');
        }
    }

    return success;
}
