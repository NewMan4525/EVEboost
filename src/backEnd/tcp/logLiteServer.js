// ./src/backEnd/tcp/logLiteServer.js
import net from 'node:net';
import { attachSocketHandlers } from './modules/attachSocketHandlers.js';
import { clearDedupCache } from './modules/messageDeduplicator.js';

const DEFAULT_PORT = 3273;
const HOST = '127.0.0.1';

/** @type {net.Server | null} */
let activeServer = null;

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
    clearDedupCache();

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
