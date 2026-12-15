// ./src/common/modules/appState.js

let isAdmin = false;
let workDirPath = '';
let runtimeState = null;

/**
 * Сохраняет статус прав администратора в памяти.
 *
 * @param {boolean} value - Новое значение флага прав администратора.
 */
export function setIsAdmin(value) {
    isAdmin = Boolean(value);
    if (runtimeState && typeof runtimeState === 'object') {
        runtimeState.isAdmin = isAdmin;
    }
}

/**
 * Возвращает текущий статус прав администратора из памяти.
 *
 * @returns {boolean} true, если процесс запущен с правами администратора.
 */
export function getIsAdmin() {
    return isAdmin;
}

/**
 * Сохраняет путь к рабочей директории приложения (%AppData%\eveboost).
 *
 * @param {string} dirPath - Абсолютный путь к рабочей директории.
 */
export function setWorkDirPath(dirPath) {
    workDirPath = typeof dirPath === 'string' ? dirPath : '';
}

/**
 * Возвращает путь к рабочей директории приложения.
 *
 * @returns {string} Путь к рабочей директории.
 */
export function getWorkDirPath() {
    return workDirPath;
}

/**
 * Сохраняет актуальный снимок состояния appState в памяти.
 *
 * @param {Record<string, unknown> | null} nextState - Объект состояния.
 */
export function setRuntimeState(nextState) {
    runtimeState = nextState ? { ...nextState } : null;
}

/**
 * Возвращает копию текущего состояния из памяти.
 *
 * @returns {Record<string, unknown> | null} Объект состояния или null.
 */
export function getRuntimeState() {
    return runtimeState ? { ...runtimeState } : null;
}

