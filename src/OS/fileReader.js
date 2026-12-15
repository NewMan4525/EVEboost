// ./src/OS/fileReader.js
import fs from 'node:fs/promises';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Читает текстовый файл по указанному пути.
 *
 * @param {string} filePath - Путь к файлу.
 * @param {BufferEncoding} [encoding='utf8'] - Кодировка чтения.
 * @returns {Promise<{ ok: true, data: string } | { ok: false, error: string }>} Результат чтения.
 */
export async function fileReader(filePath, encoding = 'utf8') {
    if (!isNonEmptyString(filePath)) {
        return { ok: false, error: 'Передан некорректный путь к файлу' };
    }

    try {
        const content = await fs.readFile(filePath, { encoding });
        return { ok: true, data: content };
    } catch (error) {
        console.error(
            `[OS:fileReader] Ошибка чтения файла "${filePath}":`,
            error,
        );
        return {
            ok: false,
            error:
                error instanceof Error ? error.message : 'Ошибка чтения файла',
        };
    }
}
