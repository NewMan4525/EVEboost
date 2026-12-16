// ./src/electron/safeCrypto.js
import { safeStorage } from 'electron';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Шифрует строку средствами ОС (Electron safeStorage) и возвращает base64.
 *
 * @param {string} plainText - Исходный секрет (токен).
 * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат шифрования.
 */
export function encryptSecret(plainText) {
  if (!isNonEmptyString(plainText)) {
    return { ok: false, error: 'Пустая строка для шифрования' };
  }

  try {
    if (!safeStorage.isEncryptionAvailable()) {
      return {
        ok: false,
        error: 'Шифрование ОС недоступно (safeStorage)',
      };
    }

    const encryptedBuffer = safeStorage.encryptString(plainText);
    return { ok: true, data: encryptedBuffer.toString('base64') };
  } catch (error) {
    console.error('[Electron:safeCrypto] Ошибка шифрования:', error);
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : 'Ошибка шифрования токена',
    };
  }
}

/**
 * Расшифровывает base64-строку, зашифрованную через encryptSecret.
 *
 * @param {string} cipherBase64 - Зашифрованная строка в base64.
 * @returns {{ ok: true, data: string } | { ok: false, error: string }} Исходный текст.
 */
export function decryptSecret(cipherBase64) {
  if (!isNonEmptyString(cipherBase64)) {
    return { ok: false, error: 'Пустой шифротекст' };
  }

  try {
    if (!safeStorage.isEncryptionAvailable()) {
      return {
        ok: false,
        error: 'Шифрование ОС недоступно (safeStorage)',
      };
    }

    const buffer = Buffer.from(cipherBase64, 'base64');
    const decrypted = safeStorage.decryptString(buffer);
    return { ok: true, data: decrypted };
  } catch (error) {
    console.error('[Electron:safeCrypto] Ошибка расшифровки:', error);
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : 'Ошибка расшифровки токена',
    };
  }
}
