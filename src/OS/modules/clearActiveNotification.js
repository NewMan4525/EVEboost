// ./src/OS/modules/clearActiveNotification.js

/**
 * Закрывает текущее активное уведомление и очищает связанный таймер.
 *
 * @param {{ currentNotification: Electron.Notification | null, closeTimer: NodeJS.Timeout | null }} state Состояние уведомлений.
 */
export function clearActiveNotification(state) {
    if (state.closeTimer) {
        clearTimeout(state.closeTimer);
        state.closeTimer = null;
    }

    if (state.currentNotification) {
        state.currentNotification.close();
        state.currentNotification = null;
    }
}
