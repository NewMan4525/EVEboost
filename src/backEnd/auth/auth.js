// ./src/backEnd/auth/auth.js
import { app } from 'electron';
import { join } from 'node:path';
import { readFile, writeFile, unlink, mkdir } from 'node:fs/promises';
import { TOKENS_FILE_NAME } from '@/common/constants/appConst.js';
import { EVE_SSO } from '@/common/constants/sso.js';
import { encryptData } from '@/backEnd/security/dataEncryptor.js';
import { decryptData } from '@/backEnd/security/dataDecryptor.js';
import { loginWithEveSso } from './modules/loginWithEveSso.js';
import { refreshAccessToken } from './modules/refreshAccessToken.js';
import { verifyAndDecodeToken } from './modules/verifyAndDecodeToken.js';

const TOKEN_REFRESH_BUFFER_MS = 60_000;

let isLoginInProgress = false;

/**
 * Возвращает полный путь к зашифрованному файлу сессии в userData.
 * @returns {string} Абсолютный путь к файлу сессии.
 */
function getSessionFilePath() {
    return join(app.getPath('userData'), TOKENS_FILE_NAME);
}

/**
 * Шифрует и сохраняет данные сессии на диск.
 * @param {{ character: object, tokens: { access_token: string, refresh_token: string, expires_in: number } }} session Объект сессии.
 * @returns {Promise<boolean>} true при успешном сохранении.
 */
async function saveSession(session) {
    try {
        const serialized = JSON.stringify(session);
        const encrypted = encryptData(serialized);
        if (!encrypted.success || !encrypted.data) return false;

        const userDataDir = app.getPath('userData');
        await mkdir(userDataDir, { recursive: true });
        await writeFile(getSessionFilePath(), encrypted.data, 'utf8');
        return true;
    } catch (err) {
        console.error('[auth]', `Ошибка сохранения сессии: ${err.message}`);
        return false;
    }
}

/**
 * Читает и расшифровывает сохранённую сессию с диска.
 * @returns {Promise<{ character: object, tokens: { access_token: string, refresh_token: string, expires_in: number } } | null>} Объект сессии или null.
 */
async function loadSession() {
    try {
        const encryptedContent = await readFile(getSessionFilePath(), 'utf8');
        const decrypted = decryptData(encryptedContent);
        if (!decrypted.success || !decrypted.data) return null;

        const parsed = JSON.parse(decrypted.data);
        if (!parsed?.character || !parsed?.tokens?.refresh_token) return null;

        return parsed;
    } catch (err) {
        if (err.code !== 'ENOENT') {
            console.error('[auth]', `Ошибка чтения сессии: ${err.message}`);
        }
        return null;
    }
}

/**
 * Запускает процесс авторизации через EVE SSO и сохраняет сессию.
 * @param {string[]} [scopes=EVE_SSO.DEFAULT_SCOPES] Запрашиваемые ESI scopes.
 * @returns {Promise<{ characterId: number, characterName: string, ownerHash: string, scopes: string[], expiresAt: number } | null>} Данные персонажа или null.
 */
export async function login(scopes = EVE_SSO.DEFAULT_SCOPES) {
    if (isLoginInProgress) {
        console.error('[auth]', 'Процесс авторизации уже запущен.');
        return null;
    }

    isLoginInProgress = true;
    try {
        const authResult = await loginWithEveSso(scopes);
        if (!authResult) return null;

        const isSaved = await saveSession(authResult);
        if (!isSaved) return null;

        return authResult.character;
    } finally {
        isLoginInProgress = false;
    }
}

/**
 * Возвращает актуальную сессию с валидным access_token (обновляет его при необходимости).
 * @returns {Promise<{ character: object, accessToken: string } | null>} Данные персонажа и действующий access_token или null.
 */
export async function getValidSession() {
    const session = await loadSession();
    if (!session) return null;

    const isTokenFresh =
        typeof session.character.expiresAt === 'number' &&
        session.character.expiresAt - TOKEN_REFRESH_BUFFER_MS > Date.now();

    if (isTokenFresh) {
        return {
            character: session.character,
            accessToken: session.tokens.access_token,
        };
    }

    const refreshedTokens = await refreshAccessToken(
        session.tokens.refresh_token,
    );
    if (!refreshedTokens) {
        await logout();
        return null;
    }

    const updatedCharacter = await verifyAndDecodeToken(
        refreshedTokens.access_token,
    );
    if (!updatedCharacter) {
        await logout();
        return null;
    }

    const updatedSession = {
        character: updatedCharacter,
        tokens: refreshedTokens,
    };

    const isSaved = await saveSession(updatedSession);
    if (!isSaved) return null;

    return {
        character: updatedCharacter,
        accessToken: refreshedTokens.access_token,
    };
}

/**
 * Возвращает профиль текущего авторизованного персонажа без раскрытия токенов (для UI).
 * @returns {Promise<{ characterId: number, characterName: string, ownerHash: string, scopes: string[], expiresAt: number } | null>} Профиль персонажа или null.
 */
export async function getCurrentCharacter() {
    const session = await getValidSession();
    return session ? session.character : null;
}

/**
 * Удаляет сохранённую сессию пользователя с диска.
 * @returns {Promise<boolean>} true при успешном выходе или отсутствии файла сессии.
 */
export async function logout() {
    try {
        await unlink(getSessionFilePath());
        return true;
    } catch (err) {
        if (err.code === 'ENOENT') return true;
        console.error('[auth]', `Ошибка удаления сессии: ${err.message}`);
        return false;
    }
}
