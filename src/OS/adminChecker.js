// ./src/OS/adminChecker.js
import { execFileSync, spawn } from 'node:child_process';
import { logger } from '../../scripts/logger.js';

/**
 * Проверяет, запущен ли текущий процесс с правами администратора в Windows.
 * Утилита fltmc.exe доступна штатно и возвращает код 0 только при наличии прав.
 *
 * @returns {boolean} true, если процесс имеет права администратора.
 */
function hasAdminRights() {
    try {
        execFileSync('fltmc.exe', [], { stdio: 'ignore', windowsHide: true });
        return true;
    } catch {
        return false;
    }
}

/**
 * Экранирует строку аргумента для безопасной передачи в PowerShell Start-Process.
 *
 * @param {string} value Исходный аргумент командной строки.
 * @returns {string} Экранированная строка в одинарных кавычках.
 */
function escapePowerShellArg(value) {
    return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * Перезапускает текущее Electron-приложение от имени администратора через UAC.
 *
 * @returns {boolean} true, если запрос на перезапуск успешно отправлен.
 */
function relaunchAsAdmin() {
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
            '[adminChecker]',
            `Ошибка при запуске UAC через PowerShell: ${err.message}`,
        );
        return false;
    }
}

/**
 * Проверяет права администратора и при необходимости перезапускает приложение с UAC.
 *
 * @returns {boolean} true — приложение уже работает с правами администратора;
 * false — инициирован перезапуск с правами администратора либо произошла ошибка.
 */
export function ensureAdmin() {
    if (process.platform !== 'win32') {
        return true;
    }

    if (hasAdminRights()) {
        logger('permission', 'ok');
        return true;
    }

    const relaunched = relaunchAsAdmin();
    if (!relaunched) {
        logger('permission', 'err');
    }

    return false;
}
