// ./src/backEnd/tcpProcesses/logMessageHandler.js
const ESI_BASE_URL = 'https://evetech.net';
const ESI_TIMEOUT_MS = 5000;

const sessionState = {
    charId: null,
    shipId: null,
    systemId: null,
    stationId: null,
};

/** @type {Map<string, { name: string | null, destinationSystemId: number | null }>} */
const stargateCache = new Map();

/**
 * Запрашивает и кэширует данные о гиперворотах из EVE ESI API.
 *
 * @param {string} gateId - Идентификатор гиперворот.
 * @returns {Promise<{ name: string | null, destinationSystemId: number | null } | null>} Данные ворот или null при ошибке.
 */
async function fetchStargateInfo(gateId) {
    if (!gateId) {
        return null;
    }

    if (stargateCache.has(gateId)) {
        return stargateCache.get(gateId) ?? null;
    }

    try {
        const response = await fetch(
            `${ESI_BASE_URL}/universe/stargates/${encodeURIComponent(gateId)}/`,
            { signal: AbortSignal.timeout(ESI_TIMEOUT_MS) },
        );

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        const info = {
            name: typeof data?.name === 'string' ? data.name : null,
            destinationSystemId: data?.destination?.system_id ?? null,
        };

        stargateCache.set(gateId, info);
        return info;
    } catch {
        return null;
    }
}

/**
 * Обрабатывает начало варпа и определяет целевую систему при варпе на гейт.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
function handleWarpTo(text, onEvent) {
    const gateMatch = text.match(/\b(500\d{5,8})\b/);
    if (!gateMatch) {
        return;
    }

    const gateId = gateMatch[1];
    console.log(`[logMessageHandler] Старт варпа на ворота ID: ${gateId}`);

    fetchStargateInfo(gateId).then((gateInfo) => {
        if (!gateInfo?.destinationSystemId) {
            return;
        }

        const label = gateInfo.name || gateId;
        console.log(
            `[logMessageHandler] Целевая система за гейтом: ${gateInfo.destinationSystemId} (${label})`,
        );

        onEvent?.({
            type: 'warp-to-gate',
            gateId,
            gateName: gateInfo.name,
            destinationSystemId: gateInfo.destinationSystemId,
        });
    });
}

/**
 * Обрабатывает изменение игровой сессии (док, андок, вход в систему).
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
function handleSessionChanged(text, onEvent) {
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
            `[logMessageHandler] Док | Станция: ${sessionState.stationId} | Система: ${sessionState.systemId}`,
        );
        onEvent?.({ type: 'docked', state: { ...sessionState } });
    } else if (text.includes('Activating space view')) {
        console.log(
            `[logMessageHandler] Андок | Система: ${sessionState.systemId} | Корабль: ${sessionState.shipId}`,
        );
        onEvent?.({ type: 'undocked', state: { ...sessionState } });
    } else if (text.includes('Heading for inflight with a valid ego True')) {
        console.log(
            `[logMessageHandler] Вход в систему: ${sessionState.systemId}`,
        );
        onEvent?.({ type: 'system-entered', state: { ...sessionState } });
    }
}

/**
 * Обрабатывает прыжок в гиперворота.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
function handleStargateJump(text, onEvent) {
    const jumpMatch = text.match(/from (\d+) to (\d+)/);
    if (!jumpMatch) {
        return;
    }

    const fromSystemId = jumpMatch[1];
    const gateId = jumpMatch[2];

    fetchStargateInfo(gateId).then((gateInfo) => {
        const gateLabel = gateInfo?.name
            ? `${gateInfo.name} (${gateId})`
            : gateId;
        console.log(
            `[logMessageHandler] Прыжок в гейт: из ${fromSystemId} -> ${gateLabel}`,
        );

        onEvent?.({
            type: 'stargate-jump',
            fromSystemId,
            gateId,
            gateName: gateInfo?.name ?? null,
            destinationSystemId: gateInfo?.destinationSystemId ?? null,
        });
    });
}

/**
 * Разбирает очищенное сообщение из LogLite-потока клиента EVE Online.
 *
 * @param {string} text - Очищенная строка сообщения.
 * @param {(event: object) => void} [onEvent] - Необязательный обработчик распознанных игровых событий.
 */
export function handleLogMessage(text, onEvent) {
    if (typeof text !== 'string' || !text) {
        return;
    }

    if (text.includes('WarpTo')) {
        handleWarpTo(text, onEvent);
        return;
    }

    if (text.startsWith('GameUI::OnSessionChanged')) {
        handleSessionChanged(text, onEvent);
        return;
    }

    if (text.includes('Enter MakeShipActive')) {
        const activeShipMatch = text.match(/args=\s*\((\d+)L/);
        if (activeShipMatch && activeShipMatch[1] !== sessionState.shipId) {
            sessionState.shipId = activeShipMatch[1];
            console.log(
                `[logMessageHandler] Активирован корабль ID: ${sessionState.shipId}`,
            );
            onEvent?.({ type: 'ship-changed', shipId: sessionState.shipId });
        }
        return;
    }

    if (text.startsWith('StopWarpIndication')) {
        const destMatch = text.match(/StopWarpIndication\s+(.+?)<br>/);
        const destination = destMatch ? destMatch[1].trim() : 'Неизвестно';
        console.log(`[logMessageHandler] Выход из варпа: ${destination}`);
        onEvent?.({ type: 'warp-stopped', destination });
        return;
    }

    if (text.startsWith('Stargate Jump')) {
        handleStargateJump(text, onEvent);
        return;
    }

    if (text.startsWith('Docking ')) {
        const stationId = text.replace('Docking ', '').trim();
        console.log(`[logMessageHandler] Запрос на док: станция ${stationId}`);
        onEvent?.({ type: 'docking-requested', stationId });
    }
}

/**
 * Возвращает снимок текущего состояния игровой сессии.
 *
 * @returns {{ charId: string | null, shipId: string | null, systemId: string | null, stationId: string | null }} Копия состояния сессии.
 */
export function getSessionState() {
    return { ...sessionState };
}
