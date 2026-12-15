// ./src/backEnd/jsonValidator.js
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Безопасно парсит JSON-строку и проверяет, что результат является объектом.
 *
 * @param {unknown} rawJson - Исходная JSON-строка.
 * @returns {{ ok: true, data: Record<string, unknown> } | { ok: false, error: string }} Результат парсинга.
 */
export function parseJsonObject(rawJson) {
    if (!isNonEmptyString(rawJson)) {
        return { ok: false, error: 'Пустое или нестроковое содержимое JSON' };
    }

    try {
        const parsed = JSON.parse(rawJson);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { ok: false, error: 'JSON не является объектом' };
        }

        return { ok: true, data: parsed };
    } catch (error) {
        return {
            ok: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Ошибка синтаксиса JSON',
        };
    }
}

/**
 * Валидирует структуру объекта состояния приложения (appState.json).
 *
 * @param {unknown} data - Распарсенный объект.
 * @returns {{ ok: true, data: { pid: number, isAdmin: boolean, esiServiceIsAvailable: boolean } } | { ok: false, error: string }} Результат валидации.
 */
export function validateAppState(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
        return { ok: false, error: 'Некорректная структура appState' };
    }

    if (!Number.isInteger(data.pid) || data.pid <= 0) {
        return { ok: false, error: 'Поле pid отсутствует или некорректно' };
    }

    if (typeof data.isAdmin !== 'boolean') {
        return { ok: false, error: 'Поле isAdmin должно быть boolean' };
    }

    if (typeof data.esiServiceIsAvailable !== 'boolean') {
        return {
            ok: false,
            error: 'Поле esiServiceIsAvailable должно быть boolean',
        };
    }

    return { ok: true, data };
}

