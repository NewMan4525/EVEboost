// ./src/backEnd/lib/libTemplateCreator.js
import { mkdir } from 'node:fs/promises';
import { RESOURCES, FILE_OPTIONS } from '@/common/constants/libSets.js';
import { MOD_DIR } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';
import { createEmptyLibFile } from './modules/createEmptyLibFile.js';

/**
 * Инициализирует директорию библиотек и создаёт пустые файлы-заготовки
 * для всех отсутствующих ресурсов из RESOURCES.
 *
 * @returns {Promise<boolean>} true при успешной инициализации, false при ошибке.
 */
export async function initLibFiles() {
    if (!MOD_DIR || typeof RESOURCES !== 'object' || RESOURCES === null) {
        console.error(
            '[libTemplateCreator]',
            'Некорректная конфигурация MOD_DIR или RESOURCES.',
        );
        return false;
    }

    try {
        await mkdir(MOD_DIR, { recursive: true });

        const keys = Object.keys(RESOURCES);
        const results = await Promise.all(
            keys.map((key) => createEmptyLibFile(key)),
        );
        const createdCount = results.filter(Boolean).length;

        if (createdCount > 0) {
            logger(
                `[libTemplateCreator] Создано пустых заготовок: ${createdCount} в папке "${FILE_OPTIONS.libsFolderName}"`,
            );
        }

        return true;
    } catch (err) {
        console.error(
            '[libTemplateCreator]',
            `Ошибка инициализации файлов библиотек: ${err.message}`,
        );
        return false;
    }
}
