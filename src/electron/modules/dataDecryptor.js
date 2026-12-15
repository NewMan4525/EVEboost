// ./src/electron/modules/dataDecryptor.js
import { safeStorage } from 'electron';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Расшифровывает строку в формате Base64 с помощью системного хранилища Electron (safeStorage).
 *
 * @param {string} encryptedBase64 - Зашифрованная строка в формате Base64.
 * @returns {{ ok: boolean, data?: string, error?: string }} Результат операции и расшифрованная строка.
 */
export function decryptData(encryptedBase64) {
    if (!isNonEmptyString(encryptedBase64)) {
        const error =
            'Передана пустая или некорректная строка для расшифровки.';
        console.error('[dataDecryptor]', error);
        return { ok: false, error };
    }

    if (!safeStorage.isEncryptionAvailable()) {
        const error = 'Системное шифрование safeStorage недоступно.';
        console.error('[dataDecryptor]', error);
        return { ok: false, error };
    }

    try {
        const encryptedBuffer = Buffer.from(encryptedBase64, 'base64');
        return {
            ok: true,
            data: safeStorage.decryptString(encryptedBuffer),
        };
    } catch (err) {
        const error = `Ошибка при расшифровке данных: ${err.message}`;
        console.error('[dataDecryptor]', error);
        return { ok: false, error };
    }
}
