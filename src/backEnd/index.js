// ./src/backEnd/index.js
import path from 'node:path';
import { fetchLatestBuildNumber } from './apiProcesses/fetchLatestBuildNumber.js';
import { downloader } from './fileProcesses/downloader.js';
import { unzipper } from './fileProcesses/unzipper.js';
import { deleter } from './fileProcesses/deleter.js';
import { fileCreator } from './fileProcesses/fileCreator.js';
import { getPathToData } from '../OS/pathFinder.js';
import { updateStaticDataChecker } from '../common/updateStaticDataChecker.js';

const SDE_BASE_URL = 'https://eveonline.com';
const SDE_LATEST_URL = `${SDE_BASE_URL}/latest.jsonl`;
const LOCAL_VERSION_NAME = 'sde_version';
const LOCAL_VERSION_EXT = 'json';

/**
 * Точка входа фоновых задач бэкенда (проверка и обновление SDE).
 */
export const main = async () => {
    try {
        const dataDir = getPathToData();
        if (!dataDir) {
            console.error('[backEnd] Не удалось определить директорию данных');
            return;
        }

        const localVersionPath = path.join(
            dataDir,
            `${LOCAL_VERSION_NAME}.${LOCAL_VERSION_EXT}`,
        );

        // 1. Проверяем, актуальны ли локальные данные
        const isUpToDate = await updateStaticDataChecker(
            localVersionPath,
            SDE_LATEST_URL,
        );

        if (isUpToDate) {
            console.info('[backEnd] Статические данные EVE актуальны');
            return;
        }

        // 2. Узнаем актуальный номер сборки для формирования ссылки на архив
        const buildNumber = await fetchLatestBuildNumber(SDE_LATEST_URL);
        if (!buildNumber) {
            return;
        }

        const archiveName = `eve-online-static-data-${buildNumber}-jsonl.zip`;
        const zipUrl = `${SDE_BASE_URL}/${archiveName}`;

        // 3. Скачиваем архив
        const isDownloaded = await downloader(dataDir, zipUrl);
        if (!isDownloaded) {
            return;
        }

        // 4. Распаковываем и удаляем временный zip-архив
        const archivePath = path.join(dataDir, archiveName);
        const isUnzipped = await unzipper(archivePath);
        console.info('[backEnd] Распаковка завершена:', isUnzipped);

        const isDeleted = await deleter(archivePath);
        console.info('[backEnd] Архив удален:', isDeleted);

        // 5. Фиксируем новую локальную версию через fileCreator
        if (isUnzipped) {
            await fileCreator(
                'file',
                dataDir,
                LOCAL_VERSION_NAME,
                LOCAL_VERSION_EXT,
                { buildNumber },
            );
        }
    } catch (error) {
        console.error('[backEnd] Ошибка при выполнении задачи:', error.message);
    }
};
