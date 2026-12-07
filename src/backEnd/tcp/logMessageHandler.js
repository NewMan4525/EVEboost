// ./src/backEnd/tcp/logMessageHandler.js
import {
    getSessionState,
    handleSessionChanged,
    handleShipChanged,
} from './modules/handleSessionChanged.js';
import {
    handleDockingRequest,
    handleStargateJump,
    handleStopWarp,
    handleWarpTo,
} from './modules/handleNavigationEvents.js';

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
        handleShipChanged(text, onEvent);
        return;
    }

    if (text.startsWith('StopWarpIndication')) {
        handleStopWarp(text, onEvent);
        return;
    }

    if (text.startsWith('Stargate Jump')) {
        handleStargateJump(text, onEvent);
        return;
    }

    if (text.startsWith('Docking ')) {
        handleDockingRequest(text, onEvent);
    }
}

export { getSessionState };
