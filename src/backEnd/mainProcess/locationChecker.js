// ./src/backEnd/mainProcess/locationChecker.js
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { FILE_OPTIONS } from '../../common/resourceList.js';
import { USER_SETTINGS } from '../../common/userSettings.js';
import { logger } from '../../../scripts/logger.js';

const DEFAULT_CHAT_DIR = path.join(
    os.homedir(),
    'Documents',
    'EVE',
    'logs',
    'Chatlogs',
);

const RX_JUMP =
    /(?:Осуществляется прыжок из\s+\S+\s+в|Jumping from\s+\S+\s+to)\s+([A-Za-z0-9\-]+)/g;
const RX_SYS_ENTER =
    /(?:в звездную систему|into solar system)\s+([A-Za-z0-9\-]+)/g;
const RX_CHAT_LOC =
    /(?:Канал изменен на Локальный|Channel changed to Local):\s*(.+)/g;

const TAIL_BUF = Buffer.allocUnsafe(8192);
const DELTA_BUF = Buffer.allocUnsafe(65536);

let curGameFile = '';
let gamePos = 0;

/**
 * Возвращает актуальные пути к директориям Chatlogs и Gamelogs.
 *
 * @returns {{ chatDir: string, gameDir: string }} Пути к директориям логов EVE Online.
 */
function resolveLogDirs() {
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
function getLatestFile(dir, onlyLocalChat = false) {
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

/**
 * Извлекает название целевой солнечной системы из очищенного текста игрового лога.
 *
 * @param {string} cleanText Текст лога без HTML-тегов.
 * @returns {string | null} Название системы или null.
 */
function extractSystemFromGameText(cleanText) {
    let detected = null;

    RX_JUMP.lastIndex = 0;
    for (const m of cleanText.matchAll(RX_JUMP)) {
        if (m[1]) detected = m[1].trim();
    }

    if (!detected) {
        RX_SYS_ENTER.lastIndex = 0;
        for (const m of cleanText.matchAll(RX_SYS_ENTER)) {
            if (m[1]) detected = m[1].trim();
        }
    }

    return detected;
}

/**
 * Читает новые байты из свежего игрового лога (Gamelogs) и определяет переход в систему.
 *
 * @returns {{ sys: string | null, fileName: string | null }} Обнаруженная система и имя файла лога.
 */
function readSystemFromGameLog() {
    const { gameDir } = resolveLogDirs();
    const filePath = getLatestFile(gameDir, false);
    if (!filePath) return { sys: null, fileName: null };

    const fileName = path.basename(filePath);
    let fd;
    try {
        fd = fs.openSync(filePath, 'r');
        const { size } = fs.fstatSync(fd);

        if (filePath !== curGameFile) {
            curGameFile = filePath;
            gamePos = Math.max(0, size - 8192);
        }

        if (size <= gamePos) return { sys: null, fileName };

        const bytesToRead = Math.min(DELTA_BUF.byteLength, size - gamePos);
        const bytesRead = fs.readSync(fd, DELTA_BUF, 0, bytesToRead, gamePos);
        gamePos += bytesRead;

        if (bytesRead === 0) return { sys: null, fileName };

        const clean = DELTA_BUF.toString('utf8', 0, bytesRead)
            .replace(/<[^>]+>/g, '')
            .replace(/\u00A0/g, ' ');

        return { sys: extractSystemFromGameText(clean), fileName };
    } catch {
        return { sys: null, fileName: null };
    } finally {
        if (fd !== undefined) fs.closeSync(fd);
    }
}
