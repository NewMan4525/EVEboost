// ./src/backEnd/fileProcesses/deleter.js
import fsp from 'node:fs/promises';
import path from 'node:path';

/**
 * Безопасно удаляет файл или директорию по указанному пути.
 *
 * @param {string} pathToTargetFile - Путь к удаляемому файлу или папке.
 * @returns {Promise<boolean>} - true при успехе, false при ошибке.
 */
export async function deleter(pathToTargetFile) {
    if (typeof pathToTargetFile !== 'string' || !pathToTargetFile.trim()) {
        return false;
    }

    // Базовая защита от случайного удаления корневых директорий диска
    const resolvedPath = path.resolve(pathToTargetFile);
    const parsedPath = path.parse(resolvedPath);
    if (resolvedPath === parsedPath.root) {
        console.error(
            '[deleter] Попытка удаления корневой директории заблокирована',
        );
        return false;
    }

    try {
        // force: true не выбросит ошибку, если файл уже отсутствует
        // maxRetries: 3 помогает на Windows, если файл на долю секунды заблокирован антивирусом
        await fsp.rm(resolvedPath, {
            recursive: true,
            force: true,
            maxRetries: 3,
            retryDelay: 100,
        });

        return true;
    } catch (error) {
        console.error(
            `[deleter] Ошибка при удалении ${pathToTargetFile}:`,
            error.message,
        );
        return false;
    }
}
