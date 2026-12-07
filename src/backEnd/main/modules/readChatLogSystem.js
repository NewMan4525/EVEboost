// ./src/backEnd/main/modules/readChatLogSystem.js
import fs from 'node:fs';
import { getLatestLogFile, resolveLogDirs } from './eveLogFiles.js';

const RX_CHAT_LOC =
    /(?:Канал изменен на Локальный|Channel changed to Local):\s*(.+)/g;
const TAIL_BUF = Buffer.allocUnsafe(8192);

/**
 * Читает хвост свежего лога локального чата и извлекает текущую систему.
 *
 * @returns {string | null} Название солнечной системы или null.
 */
export function readSystemFromChatLog() {
    const { chatDir } = resolveLogDirs();
    const filePath = getLatestLogFile(chatDir, true);
    if (!filePath) return null;

    let fd;
    try {
        fd = fs.openSync(filePath, 'r');
        const { size } = fs.fstatSync(fd);
        if (size === 0) return null;

        const start = Math.max(0, size - TAIL_BUF.byteLength);
        const bytesRead = fs.readSync(fd, TAIL_BUF, 0, size - start, start);
        if (bytesRead === 0) return null;

        const text = TAIL_BUF.toString('utf16le', 0, bytesRead).replace(
            /\u00A0/g,
            ' ',
        );

        let detected = null;
        RX_CHAT_LOC.lastIndex = 0;
        for (const m of text.matchAll(RX_CHAT_LOC)) {
            if (m[1]) detected = m[1].trim();
        }
        return detected;
    } catch {
        return null;
    } finally {
        if (fd !== undefined) fs.closeSync(fd);
    }
}
