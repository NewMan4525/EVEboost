// ./src/backEnd/tcp/modules/handleSessionChanged.js
const sessionState = {
    charId: null,
    shipId: null,
    systemId: null,
    stationId: null,
};

/**
 * Возвращает снимок текущего состояния игровой сессии.
 *
 * @returns {{ charId: string | null, shipId: string | null, systemId: string | null, stationId: string | null }} Копия состояния сессии.
 */
export function getSessionState() {
    return { ...sessionState };
}

/**
 * Обновляет ID активного корабля при событии MakeShipActive.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleShipChanged(text, onEvent) {
    const activeShipMatch = text.match(/args=\s*\((\d+)L/);
    if (activeShipMatch && activeShipMatch[1] !== sessionState.shipId) {
        sessionState.shipId = activeShipMatch[1];
        console.log(
            `[handleSessionChanged] Активирован корабль ID: ${sessionState.shipId}`,
        );
        onEvent?.({ type: 'ship-changed', shipId: sessionState.shipId });
    }
}

/**
 * Обрабатывает изменение игровой сессии (док, андок, вход в систему).
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleSessionChanged(text, onEvent) {
    const charMatch = text.match(/charid:(\d+)/);
    const shipMatch = text.match(/shipid:(\d+)/);
    const sysMatch = text.match(/solarsystemid2:(\d+)/);
    const stationMatch = text.match(/stationid:(\d+)/);

    if (charMatch) sessionState.charId = charMatch[1];
    if (shipMatch) sessionState.shipId = shipMatch[1];
    if (sysMatch) sessionState.systemId = sysMatch[1];
    sessionState.stationId = stationMatch ? stationMatch[1] : null;

    if (text.includes('Heading for station True')) {
        console.log(
            `[handleSessionChanged] Док | Станция: ${sessionState.stationId} | Система: ${sessionState.systemId}`,
        );
        onEvent?.({ type: 'docked', state: getSessionState() });
    } else if (text.includes('Activating space view')) {
        console.log(
            `[handleSessionChanged] Андок | Система: ${sessionState.systemId} | Корабль: ${sessionState.shipId}`,
        );
        onEvent?.({ type: 'undocked', state: getSessionState() });
    } else if (text.includes('Heading for inflight with a valid ego True')) {
        console.log(
            `[handleSessionChanged] Вход в систему: ${sessionState.systemId}`,
        );
        onEvent?.({ type: 'system-entered', state: getSessionState() });
    }
}
