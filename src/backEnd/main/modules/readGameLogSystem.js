// ./src/backEnd/main/modules/readGameLogSystem.js
import fs from 'node:fs';
import path from 'node:path';
import { getLatestLogFile, resolveLogDirs } from './eveLogFiles.js';

const RX_JUMP =
    /(?:Осуществляется прыжок из\s+\S+\s+в|Jumping from\s+\S+\s+to)\s+([A-Za-z0-9\-]+)/g;
const RX_SYS_ENTER =
    /(?:в звездную систему|into solar system)\s+([A-Za-z0-9\-]+)/g;

const DELTA_BUF = Buffer.allocUnsafe(65536);

let curGameFile = '';
let gamePos = 0;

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
export function readSystemFromGameLog() {
    const { gameDir } = resolveLogDirs();
    const filePath = getLatestLogFile(gameDir, false);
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
