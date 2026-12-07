// ./src/backEnd/tcp/modules/messageDeduplicator.js
const DEDUP_TTL_MS = 2000;
const MAX_DEDUP_ENTRIES = 200;

/** @type {Map<string, number>} */
const recentMessages = new Map();

/**
 * Проверяет, было ли сообщение получено в течение последних 2 секунд.
 *
 * @param {string} message - Текст сообщения.
 * @returns {boolean} true, если сообщение является дубликатом.
 */
export function isDuplicateMessage(message) {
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
 * Очищает кэш недавно полученных сообщений.
 */
export function clearDedupCache() {
    recentMessages.clear();
}
