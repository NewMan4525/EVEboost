// ./src/backEnd/securityProcesses/dataEncryptor.js
import { safeStorage } from 'electron';

/**
 * Шифрует строковые данные с помощью системного хранилища Electron (safeStorage).
 *
 * @param {string} plainText Исходная строка для шифрования.
 * @returns {{ success: boolean, data: string | null }} Объект с флагом выполнения и строкой в формате Base64 (или null при ошибке).
 */
export function encryptData(plainText) {
    if (typeof plainText !== 'string' || plainText.length === 0) {
        console.error(
            '[dataEncryptor]',
            'Переданы некорректные или пустые данные для шифрования.',
        );
        return { success: false, data: null };
    }

    if (!safeStorage.isEncryptionAvailable()) {
        console.error(
            '[dataEncryptor]',
            'Системное шифрование safeStorage недоступно в текущей среде.',
        );
        return { success: false, data: null };
    }

    try {
        const encryptedBuffer = safeStorage.encryptString(plainText);
        const base64Data = encryptedBuffer.toString('base64');

        return {
            success: true,
            data: base64Data,
        };
    } catch (error) {
        console.error(
            '[dataEncryptor]',
            `Ошибка при шифровании данных: ${error.message}`,
        );
        return { success: false, data: null };
    }
}
