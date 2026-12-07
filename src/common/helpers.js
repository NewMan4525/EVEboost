// ./src/common/helpers.js
import path from 'node:path';
import { FILE_OPTIONS } from '@/common/constants/libSets.js';
import { USER_SETTINGS } from '@/common/userSettings.js';

export const ROOT_DIR = process.cwd();

const customLibsPath = USER_SETTINGS.system?.pathToLibs;
export const MOD_DIR =
    typeof customLibsPath === 'string' && customLibsPath.trim() !== ''
        ? path.resolve(ROOT_DIR, customLibsPath.trim())
        : path.join(ROOT_DIR, FILE_OPTIONS.libsFolderName);

export const LIB_EXT = FILE_OPTIONS.libsFilesExt.startsWith('.')
    ? FILE_OPTIONS.libsFilesExt
    : `.${FILE_OPTIONS.libsFilesExt}`;

const BYTES_IN_MB = 1048576; // 1024 * 1024
const BYTES_IN_GB = 1073741824; // 1024 * 1024 * 1024

/**
 * Формирует безопасный путь к файлу библиотеки внутри MOD_DIR.
 * Защищает от Path Traversal (если передано имя с '..' или слэшами).
 *
 * @param {string} libName Имя библиотеки (ключ из RESOURCES).
 * @returns {string | null} Абсолютный путь к файлу или null при некорректном имени.
 */
export function getLibPath(libName) {
    if (typeof libName !== 'string' || !libName.trim()) {
        return null;
    }

    const safeName = path.basename(libName.trim());
    const targetPath = path.resolve(MOD_DIR, `${safeName}${LIB_EXT}`);
    const resolvedModDir = path.resolve(MOD_DIR);

    if (!targetPath.startsWith(`${resolvedModDir}${path.sep}`)) {
        return null;
    }

    return targetPath;
}

/**
 * Добавляет значение в Set внутри Map по указанному ключу.
 *
 * @template K, V
 * @param {Map<K, Set<V>>} map Целевая карта.
 * @param {K} key Ключ.
 * @param {V} val Добавляемое значение.
 */
export function addToSetMap(map, key, val) {
    if (!val) return;
    let set = map.get(key);
    if (!set) {
        set = new Set();
        map.set(key, set);
    }
    set.add(val);
}

/**
 * Добавляет уникальное значение в массив внутри Map по указанному ключу.
 *
 * @template K, V
 * @param {Map<K, V[]>} map Целевая карта.
 * @param {K} key Ключ.
 * @param {V} val Добавляемое значение.
 */
export function addToArrayMap(map, key, val) {
    if (!val) return;
    let list = map.get(key);
    if (!list) {
        list = [];
        map.set(key, list);
    }
    if (!list.includes(val)) {
        list.push(val);
    }
}

/**
 * Конвертирует мегабайты в байты.
 *
 * @param {number} mb Значение в мегабайтах.
 * @returns {number} Значение в байтах.
 */
export const mbToBytes = (mb) => (Number(mb) || 0) * BYTES_IN_MB;

/**
 * Форматирует байты в строку мегабайт.
 *
 * @param {number} bytes Количество байт.
 * @param {number} [decimals=2] Количество знаков после запятой.
 * @returns {string} Отформатированное значение в МБ.
 */
export const bytesToMb = (bytes, decimals = 2) =>
    (bytes / BYTES_IN_MB).toFixed(decimals);

/**
 * Форматирует байты в строку гигабайт.
 *
 * @param {number} bytes Количество байт.
 * @param {number} [decimals=2] Количество знаков после запятой.
 * @returns {string} Отформатированное значение в ГБ.
 */
export const bytesToGb = (bytes, decimals = 2) =>
    (bytes / BYTES_IN_GB).toFixed(decimals);

/**
 * Возвращает прошедшее время от метки performance.now() в миллисекундах.
 *
 * @param {number} startTime Начальная метка времени.
 * @param {number} [decimals=1] Количество знаков после запятой.
 * @returns {string} Прошедшее время в мс.
 */
export const elapsedMs = (startTime, decimals = 1) =>
    (performance.now() - startTime).toFixed(decimals);

/**
 * Декодирует полезную нагрузку (payload) JWT-токена.
 *
 * @param {string} token Строка JWT.
 * @returns {object | null} Распарсенный объект payload или null при ошибке.
 */
export function decodeJwtPayload(token) {
    if (typeof token !== 'string') return null;
    try {
        const jwtBody = token.split('.').at(1);
        if (!jwtBody) return null;
        return JSON.parse(Buffer.from(jwtBody, 'base64url').toString('utf8'));
    } catch {
        return null;
    }
}

/**
 * Рекурсивно замораживает объект и вложенные структуры конфигурации.
 *
 * @template T
 * @param {T} obj Исходный объект.
 * @returns {Readonly<T>} Неизменяемый объект.
 */
function deepFreeze(obj) {
    if (obj === null || typeof obj !== 'object') return obj;
    for (const value of Object.values(obj)) {
        if (
            value &&
            typeof value === 'object' &&
            !(value instanceof Set) &&
            !(value instanceof RegExp)
        ) {
            deepFreeze(value);
        }
    }
    return Object.freeze(obj);
}

/**
 * Проверяет, что целевой путь находится строго внутри базовой директории.
 * Защищает от атак типа Path Traversal.
 *
 * @param {string} baseDir Базовая директория.
 * @param {string} targetPath Проверяемый путь.
 * @returns {boolean} true, если путь безопасен.
 */
export function isPathInsideDir(baseDir, targetPath) {
    if (typeof baseDir !== 'string' || typeof targetPath !== 'string') {
        return false;
    }
    const resolvedBase = path.resolve(baseDir);
    const resolvedTarget = path.resolve(targetPath);
    return resolvedTarget.startsWith(`${resolvedBase}${path.sep}`);
}

