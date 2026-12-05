// ./src/backEnd/tcpProcesses/logLiteServer.js
import net from 'node:net';
import { handleLogMessage } from './logMessageHandler.js';

const DEFAULT_PORT = 3273;
const HOST = '127.0.0.1';
const DEDUP_TTL_MS = 2000;
const MAX_DEDUP_ENTRIES = 200;
const MAX_TAIL_LENGTH = 10000;
const MIN_MESSAGE_LENGTH = 9;

// Управляющие символы (кроме \r, \n, \t) и символ замены UTF-8
// eslint-disable-next-line no-control-regex
const BINARY_DELIMITER_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFD]+/;

/** @type {net.Server | null} */
let activeServer = null;

/** @type {Map<string, number>} */
const recentMessages = new Map();

/**
 * Проверяет, было ли сообщение получено в течение последних 2 секунд.
 *
 * @param {string} message - Текст сообщения.
 * @returns {boolean} true, если сообщение является дубликатом.
 */
function isDuplicateMessage(message) {
    const now = Date.now();

    for (const [key, timestamp] of recentMessages) {
        if (now - timestamp > DEDUP_TTL_MS) {
            recentMessages.delete(key);
        }
    }

    if (recentMessages.has(message)) {
        return true;
    }

    if (recentMessages.size >= MAX_DEDUP_ENTRIES) {
        const oldestKey = recentMessages.keys().next().value;
        if (oldestKey !== undefined) {
            recentMessages.delete(oldestKey);
        }
    }

    recentMessages.set(message, now);
    return false;
}

/**
 * Настраивает обработку входящего TCP-потока от клиента EVE Online.
 *
 * @param {net.Socket} socket - Подключённый сокет клиента.
 * @param {(event: object) => void} [onEvent] - Колбэк для игровых событий.
 */
function attachSocketHandlers(socket, onEvent) {
    console.log(
        `[logLiteServer] Подключился процесс EVE: ${socket.remotePort}`,
    );
    let tail = '';

    socket.on('data', (chunk) => {
        const combined = tail + chunk.toString('utf8');
        const parts = combined.split(BINARY_DELIMITER_REGEX);

        tail = parts.pop() || '';
        if (tail.length > MAX_TAIL_LENGTH) {
            tail = '';
        }

        for (const part of parts) {
            const clean = part.trim();
            if (
                clean.length >= MIN_MESSAGE_LENGTH &&
                !isDuplicateMessage(clean)
            ) {
                handleLogMessage(clean, onEvent);
            }
        }
    });

    socket.on('error', (error) => {
        console.warn('[logLiteServer] Ошибка сокета:', error.message);
    });

    socket.on('close', () => {
        console.log('[logLiteServer] Процесс EVE отключился');
    });
}

/**
 * Запускает локальный TCP-сервер для приёма логов LogLite от клиента EVE Online.
 *
 * @param {object} [options] - Параметры запуска.
 * @param {number} [options.port=3273] - Локальный TCP-порт.
 * @param {(event: object) => void} [options.onEvent] - Колбэк для передачи распознанных игровых событий.
 * @returns {Promise<boolean>} true при успешном запуске сервера, иначе false.
 */
export function startLogLiteServer({ port = DEFAULT_PORT, onEvent } = {}) {
    if (activeServer) {
        console.warn('[logLiteServer] Сервер уже запущен');
        return Promise.resolve(true);
    }

    return new Promise((resolve) => {
        const server = net.createServer((socket) => {
            attachSocketHandlers(socket, onEvent);
        });

        server.once('error', (error) => {
            console.error(
                '[logLiteServer] Не удалось запустить сервер:',
                error.message,
            );
            activeServer = null;
            resolve(false);
        });

        server.listen(port, HOST, () => {
            activeServer = server;
            console.log(
                `[logLiteServer] TCP-сервер LogLite запущен на ${HOST}:${port}`,
            );
            resolve(true);
        });
    });
}

/**
 * Останавливает запущенный TCP-сервер LogLite и очищает буфер дубликатов.
 *
 * @returns {Promise<boolean>} true после успешной остановки сервера.
 */
export function stopLogLiteServer() {
    if (!activeServer) {
        return Promise.resolve(true);
    }

    const serverToClose = activeServer;
    activeServer = null;
    recentMessages.clear();

    return new Promise((resolve) => {
        serverToClose.close((error) => {
            if (error) {
                console.error(
                    '[logLiteServer] Ошибка при остановке сервера:',
                    error.message,
                );
                resolve(false);
                return;
            }
            console.log('[logLiteServer] TCP-сервер LogLite остановлен');
            resolve(true);
        });
    });
}
