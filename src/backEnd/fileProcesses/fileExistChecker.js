// ./src/backEnd/fileProcesses/fileExistChecker.js
import fsp from 'node:fs/promises';

/**
 * Проверяет наличие файла по указанному пути.
 *
 * @param {string} pathToTargetFile - Полный путь к проверяемому файлу.
 * @returns {Promise<boolean>} true, если файл существует; иначе false.
 */
export async function fileExistChecker(pathToTargetFile) {
    try {
        if (!pathToTargetFile || typeof pathToTargetFile !== 'string') {
            return false;
        }
        const stat = await fsp.stat(pathToTargetFile);
        return stat.isFile();
    } catch {
        return false;
    }
}
