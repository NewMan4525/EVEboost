import path from 'node:path';

import { downloader } from './fileProcesses/downloader';
import { unzipper } from './fileProcesses/unzipper';
import { deleter } from './fileProcesses/deleter';
import { getPathToData } from '../OS/pathFinder';
export const main = async () => {
    try {
        const url =
            'https://developers.eveonline.com/static-data/tranquility/eve-online-static-data-3772124-jsonl.zip';
        const dataDir = getPathToData(); // C:\Users\User\AppData\Roaming\eveboost

        // 1. Скачиваем архив в папку eveboost
        const isDownloaded = await downloader(dataDir, url);

        if (isDownloaded) {
            // 2. Распаковываем в C:\Users\User\AppData\Roaming\eveboost\eve-online-static-data-3142455-jsonl
            const archivePath = path.join(
                dataDir,
                path.basename(new URL(url).pathname),
            );
            const isUnzipped = await unzipper(archivePath);
            console.log('Распаковка завершена:', isUnzipped);
            const deleted = await deleter(archivePath);
            console.log('zip удален:', deleted);
        }
    } catch (error) {
        console.error('[main] Ошибка при выполнении задачи:', error);
    }
};
