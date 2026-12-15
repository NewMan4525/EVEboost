// ./src/electron/modules/dataEncryptor.js
import { safeStorage } from 'electron';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Шифрует строку с помощью системного хранилища Electron (safeStorage).
 *
 * @param {string} plainText - Исходная строка для шифрования.
 * @returns {{ ok: boolean, data?: string, error?: string }} Результат операции и зашифрованная строка в Base64.
 */
export function encryptData(plainText) {
    if (!isNonEmptyString(plainText)) {
        const error = 'Передана пустая или некорректная строка для шифрования.';
        console.error('[dataEncryptor]', error);
        return { ok: false, error };
    }

    if (!safeStorage.isEncryptionAvailable()) {
        const error = 'Системное шифрование safeStorage недоступно.';
        console.error('[dataEncryptor]', error);
        return { ok: false, error };
    }

    try {
        const encryptedBuffer = safeStorage.encryptString(plainText);
        return {
            ok: true,
            data: encryptedBuffer.toString('base64'),
        };
    } catch (err) {
        const error = `Ошибка при шифровании данных: ${err.message}`;
        console.error('[dataEncryptor]', error);
        return { ok: false, error };
    }
}
