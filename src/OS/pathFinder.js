// ./src/OS/pathFinder.js
import path from 'node:path';
import { app } from 'electron';

/**
 * Возвращает полный путь к папке userData или к конкретному файлу/подпапке внутри нее.
 *
 * @param {string} [targetFile=''] - Относительный путь к файлу или папке внутри userData.
 * @returns {string|null} Полный безопасный путь или null при ошибке.
 */
export function getPathToData(targetFile = '') {
    if (typeof targetFile !== 'string') {
        console.error('[pathFinder] Некорректный тип параметра targetFile');
        return null;
    }

    try {
        const baseDir = path.resolve(app.getPath('userData'));
        const trimmedTarget = targetFile.trim();

        if (!trimmedTarget) {
            return baseDir;
        }

        const resolvedTarget = path.resolve(baseDir, trimmedTarget);

        // Защита от выхода за пределы директории userData
        if (
            resolvedTarget !== baseDir &&
            !resolvedTarget.startsWith(baseDir + path.sep)
        ) {
            console.error(
                `[pathFinder] Попытка доступа за пределы userData: ${targetFile}`,
            );
            return null;
        }

        return resolvedTarget;
    } catch (error) {
        console.error(
            '[pathFinder] Ошибка получения пути userData:',
            error.message,
        );
        return null;
    }
}
