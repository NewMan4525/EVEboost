// ./src/OS/modules/hasAdminRights.js
import { execFileSync } from 'node:child_process';

/**
 * Проверяет, запущен ли текущий процесс с правами администратора в Windows.
 * Утилита fltmc.exe доступна штатно и возвращает код 0 только при наличии прав.
 *
 * @returns {boolean} true, если процесс имеет права администратора.
 */
export function hasAdminRights() {
    try {
        execFileSync('fltmc.exe', [], { stdio: 'ignore', windowsHide: true });
        return true;
    } catch {
        return false;
    }
}
