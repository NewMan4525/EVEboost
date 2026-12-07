// ./src/OS/modules/executeStandbyPurge.js
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { PURGE_STANDBY_CS } from '@/common/constants/system.js';

const execFileAsync = promisify(execFile);

/**
 * Выполняет сброс системного Standby List в Windows (требуются права администратора).
 *
 * @returns {Promise<boolean>} true, если NtSetSystemInformation вернул статус 0.
 */
export async function executeStandbyPurge() {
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
            '[executeStandbyPurge]',
            `Ошибка вызова очистки Standby List: ${err.message}`,
        );
        return false;
    }
}
