// ./src/OS/modules/relaunchAsAdmin.js
import { spawn } from 'node:child_process';
import { escapePowerShellArg } from './escapePowerShellArg.js';

/**
 * Перезапускает текущее Electron-приложение от имени администратора через UAC.
 *
 * @returns {boolean} true, если запрос на перезапуск успешно отправлен.
 */
export function relaunchAsAdmin() {
    const execPath = escapePowerShellArg(process.execPath);
    const workingDir = escapePowerShellArg(process.cwd());
    const rawArgs = process.argv.slice(1);

    const psCommand =
        rawArgs.length > 0
            ? `Start-Process -FilePath ${execPath} -ArgumentList @(${rawArgs.map(escapePowerShellArg).join(',')}) -WorkingDirectory ${workingDir} -Verb RunAs`
            : `Start-Process -FilePath ${execPath} -WorkingDirectory ${workingDir} -Verb RunAs`;

    try {
        const child = spawn(
            'powershell.exe',
            [
                '-NoProfile',
                '-NonInteractive',
                '-WindowStyle',
                'Hidden',
                '-Command',
                psCommand,
            ],
            {
                detached: true,
                stdio: 'ignore',
                windowsHide: true,
            },
        );
        child.unref();
        return true;
    } catch (err) {
        console.error(
            '[relaunchAsAdmin]',
            `Ошибка при запуске UAC через PowerShell: ${err.message}`,
        );
        return false;
    }
}
