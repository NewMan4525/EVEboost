// ./src/backEnd/tcp/modules/handleNavigationEvents.js
import { fetchStargateInfo } from './fetchStargateInfo.js';

/**
 * Обрабатывает начало варпа и определяет целевую систему при варпе на гейт.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleWarpTo(text, onEvent) {
    const gateMatch = text.match(/\b(500\d{5,8})\b/);
    if (!gateMatch) {
        return;
    }

    const gateId = gateMatch[1];
    console.log(`[handleNavigationEvents] Старт варпа на ворота ID: ${gateId}`);

    fetchStargateInfo(gateId).then((gateInfo) => {
        if (!gateInfo?.destinationSystemId) {
            return;
        }

        const label = gateInfo.name || gateId;
        console.log(
            `[handleNavigationEvents] Целевая система за гейтом: ${gateInfo.destinationSystemId} (${label})`,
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
 * Обрабатывает прыжок в гиперворота.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleStargateJump(text, onEvent) {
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
            `[handleNavigationEvents] Прыжок в гейт: из ${fromSystemId} -> ${gateLabel}`,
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
 * Обрабатывает остановку индикации варпа.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleStopWarp(text, onEvent) {
    const destMatch = text.match(/StopWarpIndication\s+(.+?)<br>/);
    const destination = destMatch ? destMatch[1].trim() : 'Неизвестно';
    console.log(`[handleNavigationEvents] Выход из варпа: ${destination}`);
    onEvent?.({ type: 'warp-stopped', destination });
}

/**
 * Обрабатывает запрос на стыковку со станцией.
 *
 * @param {string} text - Строка лога.
 * @param {(event: object) => void} [onEvent] - Колбэк для передачи события дальше.
 */
export function handleDockingRequest(text, onEvent) {
    const stationId = text.replace('Docking ', '').trim();
    console.log(`[handleNavigationEvents] Запрос на док: станция ${stationId}`);
    onEvent?.({ type: 'docking-requested', stationId });
}
