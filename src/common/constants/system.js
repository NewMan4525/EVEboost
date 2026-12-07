// ./src/common/constants/system.js
import path from 'node:path';
import { ROOT_DIR } from '@/common/constants/paths.js';

export const RESET_AFFINITY_CS = `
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

export const BOOST_PROCS = [
    'node.exe',
    'electron.exe',
    'eveboost.exe',
    'cmd.exe',
    'powershell.exe',
    'conhost.exe',
    'windowsterminal.exe',
];

export const IGNORE_PROCS = [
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

export const POWERSHELL_EXE =
    'C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe';
export const PS_TIMEOUT_MS = 5000;

// Константы Windows Storage Management API (MSFT_Disk)
export const BUS_TYPE_NVME = 17;
export const MEDIA_TYPE_HDD = 3;
export const MEDIA_TYPE_SSD = 4;

export const DEFAULT_CONCURRENCY = 8;
export const PIDS_DIR = path.join(ROOT_DIR, '.pids');
export const CURRENT_EXE_NAME = path.basename(process.execPath).toLowerCase();
export const ALLOWED_WORKER_EXES = new Set([
    'node.exe',
    'powershell.exe',
    CURRENT_EXE_NAME,
]);
export const BYTES_IN_MB = 1048576;

export const PURGE_STANDBY_CS = `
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

export const FILE_FLAG_NO_BUFFERING = 0x20000000;
