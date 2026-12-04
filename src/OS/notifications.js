import { Notification } from 'electron';
import path from 'path';
import appIconPath from '../assets/icon.ico';

let currentNotification = null;

export const showNotification = (title, body, autoCloseMs = 3000) => {
    if (!Notification.isSupported()) return;

    // 1. Если предыдущее уведомление ещё висит — закрываем и удаляем его
    if (currentNotification) {
        currentNotification.close();
        currentNotification = null;
    }

    // 2. Создаем новое уведомление
    currentNotification = new Notification({
        title,
        body,
        icon: path.resolve(__dirname, appIconPath),
        silent: true, // Не пиликать каждый раз при сворачивании в трей
    });

    currentNotification.show();

    // 3. Автоматически убираем уведомление из центра уведомлений через 3 секунды
    if (autoCloseMs > 0) {
        setTimeout(() => {
            if (currentNotification) {
                currentNotification.close();
                currentNotification = null;
            }
        }, autoCloseMs);
    }
};
