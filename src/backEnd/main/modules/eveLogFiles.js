// ./src/backEnd/main/modules/eveLogFiles.js
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { FILE_OPTIONS } from '@/common/constants/libSets.js';

const DEFAULT_CHAT_DIR = path.join(
    os.homedir(),
    'Documents',
    'EVE',
    'logs',
    'Chatlogs',
);

/**
 * Возвращает актуальные пути к директориям Chatlogs и Gamelogs.
 *
 * @returns {{ chatDir: string, gameDir: string }} Пути к директориям логов EVE Online.
 */
export function resolveLogDirs() {
    const customChat = FILE_OPTIONS.pathToLocalChat;
    const chatDir =
        typeof customChat === 'string' &&
        customChat &&
        fs.existsSync(customChat)
            ? customChat
            : DEFAULT_CHAT_DIR;

    return {
        chatDir,
        gameDir: path.join(path.dirname(chatDir), 'Gamelogs'),
    };
}

/**
 * Находит самый свежий .txt файл в указанной директории.
 *
 * @param {string} dir Директория с логами.
 * @param {boolean} [onlyLocalChat=false] Фильтровать только файлы локального чата.
 * @returns {string | null} Полный путь к свежему файлу или null.
 */
export function getLatestLogFile(dir, onlyLocalChat = false) {
    try {
        let latestFile = null;
        let latestMtime = 0;

        for (const name of fs.readdirSync(dir)) {
            if (
                onlyLocalChat &&
                !name.startsWith('Локальный_') &&
                !name.startsWith('Local_')
            ) {
                continue;
            }
            if (!name.endsWith('.txt')) continue;

            const fullPath = path.join(dir, name);
            const { mtimeMs } = fs.statSync(fullPath);
            if (mtimeMs > latestMtime) {
                latestMtime = mtimeMs;
                latestFile = fullPath;
            }
        }
        return latestFile;
    } catch {
        return null;
    }
}
