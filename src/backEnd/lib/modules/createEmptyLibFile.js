// ./src/backEnd/lib/modules/createEmptyLibFile.js
import { writeFile } from 'node:fs/promises';
import { MOD_DIR, getLibPath, isPathInsideDir } from '@/common/helpers.js';
import { isPathInsideDir } from './isPathInsideDir.js';

/**
 * Создаёт один пустой файл-заготовку, если он ещё не существует.
 *
 * @param {string} key Ключ ресурса из RESOURCES.
 * @returns {Promise<boolean>} true, если файл был создан; false, если уже существовал.
 */
export async function createEmptyLibFile(key) {
    const filePath = getLibPath(key);

    if (!filePath || !isPathInsideDir(MOD_DIR, filePath)) {
        throw new Error(
            `Некорректный или небезопасный путь для ключа "${key}"`,
        );
    }

    try {
        await writeFile(filePath, '', { flag: 'wx' });
        return true;
    } catch (err) {
        if (err.code === 'EEXIST') {
            return false;
        }
        throw err;
    }
}
