// ./src/OS/modules/extractDriveLetter.js
import path from 'node:path';

/**
 * Извлекает валидную букву логического диска (A–Z) из файлового пути.
 *
 * @param {string} targetPath - Целевой путь на диске.
 * @returns {string | null} Заглавная буква диска или null, если извлечь не удалось.
 */
export function extractDriveLetter(targetPath) {
    if (typeof targetPath !== 'string' || !targetPath.trim()) {
        return null;
    }

    const parsedRoot = path.parse(path.resolve(targetPath)).root;
    const driveLetter = parsedRoot.replace(/[^a-zA-Z]/g, '').toUpperCase();

    return /^[A-Z]$/.test(driveLetter) ? driveLetter : null;
}
