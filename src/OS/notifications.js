// ./src/OS/notifications.js
import path from 'node:path';
import { Notification } from 'electron';
import appIconPath from '../assets/icon.ico';

let currentNotification = null;
let closeTimer = null;

/**
 * Отображает системное уведомление ОС, закрывая предыдущее активное.
 *
 * @param {string} title - Заголовок уведомления.
 * @param {string} body - Текст уведомления.
 * @param {number} [autoCloseMs=3000] - Время автозакрытия в мс (0 — не закрывать).
 * @returns {boolean} true при успешном показе, false при ошибке или неподдержке.
 */
export function showNotification(title, body, autoCloseMs = 3000) {
    if (!Notification.isSupported()) {
        return false;
    }

    try {
        if (closeTimer) {
            clearTimeout(closeTimer);
            closeTimer = null;
        }

        if (currentNotification) {
            currentNotification.close();
            currentNotification = null;
        }

        const notification = new Notification({
            title: String(title ?? ''),
            body: String(body ?? ''),
            icon: path.resolve(__dirname, appIconPath),
            silent: true,
        });

        currentNotification = notification;
        notification.show();

        if (autoCloseMs > 0) {
            closeTimer = setTimeout(() => {
                if (currentNotification === notification) {
                    notification.close();
                    currentNotification = null;
                }
                closeTimer = null;
            }, autoCloseMs);
        }

        return true;
    } catch (error) {
        console.error(
            '[notifications] Ошибка показа уведомления:',
            error.message,
        );
        return false;
    }
}
