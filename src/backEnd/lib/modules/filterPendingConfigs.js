// ./src/backEnd/lib/modules/filterPendingConfigs.js
import { stat } from 'node:fs/promises';
import { getLibPath } from '@/common/helpers.js';
import { logger } from '@scripts/logger.js';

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
 * Отбирает конфигурации библиотек, которые ещё не собраны,
 * а для уже готовых записывает статус 'ok' в логгер.
 *
 * @param {Array<object>} allConfigs Список всех конфигураций ресурсов.
 * @returns {Promise<Array<object>>} Конфигурации, требующие сборки.
 */
export async function filterPendingConfigs(allConfigs) {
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
