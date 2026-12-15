// ./src/electron/appPaths.js
import { app } from 'electron';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Возвращает путь к рабочей директории пользователя (%AppData%\eveboost).
 *
 * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат получения пути.
 */
export function getUserDataDir() {
    try {
        const userDataPath = app.getPath('userData');
        if (!isNonEmptyString(userDataPath)) {
            return {
                ok: false,
                error: 'Electron вернул пустой путь директории userData',
            };
        }

        return { ok: true, data: userDataPath };
    } catch (error) {
        console.error('[electron:appPaths] Ошибка получения userData:', error);
        return {
            ok: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Ошибка получения пути userData',
        };
    }
}
