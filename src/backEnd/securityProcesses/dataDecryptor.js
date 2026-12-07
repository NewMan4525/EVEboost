// ./src/backEnd/securityProcesses/dataDecryptor.js
import { safeStorage } from 'electron';

/**
 * Расшифровывает строку в формате Base64, ранее зашифрованную через safeStorage.
 *
 * @param {string} encryptedBase64 Зашифрованная строка в формате Base64.
 * @returns {{ success: boolean, data: string | null }} Объект с флагом выполнения и расшифрованной строкой (или null при ошибке).
 */
export function decryptData(encryptedBase64) {
    if (typeof encryptedBase64 !== 'string' || encryptedBase64.length === 0) {
        console.error(
            '[dataDecryptor]',
            'Передана некорректная или пустая строка для расшифровки.',
        );
        return { success: false, data: null };
    }

    if (!safeStorage.isEncryptionAvailable()) {
        console.error(
            '[dataDecryptor]',
            'Системное шифрование safeStorage недоступно в текущей среде.',
        );
        return { success: false, data: null };
    }

    try {
        const encryptedBuffer = Buffer.from(encryptedBase64, 'base64');
        const decryptedText = safeStorage.decryptString(encryptedBuffer);

        return {
            success: true,
            data: decryptedText,
        };
    } catch (error) {
        console.error(
            '[dataDecryptor]',
            `Ошибка при расшифровке данных: ${error.message}`,
        );
        return { success: false, data: null };
    }
}
