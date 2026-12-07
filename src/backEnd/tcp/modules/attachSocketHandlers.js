// ./src/backEnd/tcp/modules/attachSocketHandlers.js
import { handleLogMessage } from '../logMessageHandler.js';
import { isDuplicateMessage } from './messageDeduplicator.js';

const MAX_TAIL_LENGTH = 10000;
const MIN_MESSAGE_LENGTH = 9;

// Управляющие символы (кроме \r, \n, \t) и символ замены UTF-8
// eslint-disable-next-line no-control-regex
const BINARY_DELIMITER_REGEX = /[\x00-\x08\x0B\x0C\x0E-\x1F\uFFFD]+/;

/**
 * Настраивает обработку входящего TCP-потока от клиента EVE Online.
 *
 * @param {import('node:net').Socket} socket - Подключённый сокет клиента.
 * @param {(event: object) => void} [onEvent] - Колбэк для игровых событий.
 */
export function attachSocketHandlers(socket, onEvent) {
    console.log(
        `[attachSocketHandlers] Подключился процесс EVE: ${socket.remotePort}`,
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
        console.warn('[attachSocketHandlers] Ошибка сокета:', error.message);
    });

    socket.on('close', () => {
        console.log('[attachSocketHandlers] Процесс EVE отключился');
    });
}
