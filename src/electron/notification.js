// ./src/electron/notification.js
import { Notification } from 'electron';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Показывает системное уведомление средствами Electron.
 *
 * @param {string} title - Заголовок уведомления.
 * @param {string} body - Текст уведомления.
 * @returns {boolean} true, если уведомление успешно отправлено; иначе false.
 */
export function showSystemNotification(title, body) {
  try {
    if (!isNonEmptyString(title) || !isNonEmptyString(body)) {
      return false;
    }

    if (!Notification.isSupported()) {
      return false;
    }

    const notification = new Notification({ title, body });
    notification.show();
    return true;
  } catch (error) {
    console.error(
      '[notification] Ошибка при показе системного уведомления:',
      error,
    );
    return false;
  }
}
