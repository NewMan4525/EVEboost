// ./src/backEnd/fileProcesses/fileCreator.js
import fsp from 'node:fs/promises';
import path from 'node:path';

/**
 * Создаёт папку или файл с указанным содержимым.
 *
 * @param {'folder'|'file'} flag - Режим работы: 'folder' или 'file'.
 * @param {string} pathToCreateFolder - Путь к целевой директории.
 * @param {string} [fileName] - Имя файла без расширения (для flag === 'file').
 * @param {string} [ext] - Расширение файла без точки или с точкой (например, 'json').
 * @param {string|object|Buffer} [content=''] - Содержимое файла.
 * @returns {Promise<boolean>} true при успехе, false при ошибке.
 */
export async function fileCreator(
    flag,
    pathToCreateFolder,
    fileName,
    ext,
    content = '',
) {
    try {
        if (!pathToCreateFolder || typeof pathToCreateFolder !== 'string') {
            return false;
        }

        if (flag === 'folder') {
            await fsp.mkdir(pathToCreateFolder, { recursive: true });
            return true;
        }

        if (flag === 'file') {
            if (!fileName) return false;

            await fsp.mkdir(pathToCreateFolder, { recursive: true });

            const normalizedExt = ext
                ? ext.startsWith('.')
                    ? ext
                    : `.${ext}`
                : '';
            const fullFilePath = path.join(
                pathToCreateFolder,
                `${fileName}${normalizedExt}`,
            );

            let dataToWrite = content;
            if (
                typeof content === 'object' &&
                content !== null &&
                !Buffer.isBuffer(content)
            ) {
                dataToWrite = JSON.stringify(content, null, 2);
            } else if (content === undefined || content === null) {
                dataToWrite = '';
            }

            await fsp.writeFile(fullFilePath, dataToWrite, 'utf8');
            return true;
        }

        return false;
    } catch (error) {
        console.error(
            `[fileCreator] Ошибка при создании (${flag}):`,
            error.message,
        );
        return false;
    }
}
