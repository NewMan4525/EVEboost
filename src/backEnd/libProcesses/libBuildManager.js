// ./src/backEnd/libProcesses/libBuildManager.js
import { access, mkdir, stat } from 'node:fs/promises';
import { RESOURCES } from '../../common/resourceList.js';
import { loadEsiDatabase, collectTokensForConfig } from './esiSearcher.js';
import {
    DEFAULT_INDEX_FILE,
    parseResFileIndex,
    buildLibraryFileAsync,
} from './libBuilder.js';
import { MOD_DIR, getLibPath } from '../../common/helpers.js';
import { logger } from '../../../scripts/logger.js';

/**
 * Проверяет, требуется ли сборка для указанного ключа библиотеки
 * (файл отсутствует, недоступен или имеет нулевой размер).
 *
 * @param {string} outKey Ключ выходного файла библиотеки.
 * @returns {Promise<boolean>} true, если файл нужно собрать.
 */
async function needsBuild(outKey) {
    const libPath = getLibPath(outKey);
    if (!libPath) return true;

    try {
        const fileStat = await stat(libPath);
        return fileStat.size === 0;
    } catch {
        return true;
    }
}

/**
 * Проверяет существование и доступность файла на диске.
 *
 * @param {string} filePath Путь к файлу.
 * @returns {Promise<boolean>} true, если файл доступен.
 */
async function fileExists(filePath) {
    try {
        await access(filePath);
        return true;
    } catch {
        return false;
    }
}

/**
 * Отбирает конфигурации библиотек, которые ещё не собраны,
 * а для уже готовых записывает статус 'ok' в логгер.
 *
 * @param {Array<object>} allConfigs Список всех конфигураций ресурсов.
 * @returns {Promise<Array<object>>} Конфигурации, требующие сборки.
 */
async function filterPendingConfigs(allConfigs) {
    const checks = await Promise.all(
        allConfigs.map(async (cfg) => ({
            cfg,
            pending: await needsBuild(cfg.outKey),
        })),
    );

    const pendingConfigs = [];
    for (const { cfg, pending } of checks) {
        if (pending) {
            pendingConfigs.push(cfg);
        } else {
            logger(cfg.outKey, 'ok');
        }
    }

    return pendingConfigs;
}

/**
 * Запускает сборку всех отсутствующих или пустых файлов библиотек ресурсов.
 *
 * @param {string} [indexFile=DEFAULT_INDEX_FILE] Путь к resfileindex.txt.
 * @returns {Promise<boolean>} true, если все библиотеки успешно собраны или уже актуальны; false при ошибке.
 */
export async function buildAllLibraries(indexFile = DEFAULT_INDEX_FILE) {
    if (!MOD_DIR || typeof RESOURCES !== 'object' || RESOURCES === null) {
        console.error(
            '[libBuildManager]',
            'Некорректная конфигурация MOD_DIR или RESOURCES.',
        );
        return false;
    }

    try {
        await mkdir(MOD_DIR, { recursive: true });

        const allConfigs = Object.values(RESOURCES);
        const pendingConfigs = await filterPendingConfigs(allConfigs);

        if (pendingConfigs.length === 0) return true;

        if (!(await fileExists(indexFile))) {
            for (const cfg of pendingConfigs) {
                logger(cfg.outKey, 'err');
            }
            console.error(
                '[libBuildManager]',
                `Индексный файл не найден: ${indexFile}`,
            );
            return false;
        }

        const [db, parsedIndex] = await Promise.all([
            loadEsiDatabase(),
            parseResFileIndex(indexFile),
        ]);

        if (!db || !parsedIndex) {
            for (const cfg of pendingConfigs) {
                logger(cfg.outKey, 'err');
            }
            console.error(
                '[libBuildManager]',
                'Не удалось загрузить базу ESI или индекс ресурсов.',
            );
            return false;
        }

        const writeTasks = pendingConfigs.map((cfg) => {
            const tokenMap = collectTokensForConfig(cfg, db);
            return buildLibraryFileAsync(cfg, tokenMap, parsedIndex);
        });

        const results = await Promise.all(writeTasks);
        return results.every(Boolean);
    } catch (err) {
        console.error(
            '[libBuildManager]',
            `Критическая ошибка при сборке библиотек: ${err.message}`,
        );
        return false;
    }
}
