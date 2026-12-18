// ./src/backEnd/tokensStorage.js
import { fileDelete } from '@/OS/fileDelete.js';
import { fileReader } from '@/OS/fileReader.js';
import { parseJsonObject } from '@/backEnd/jsonValidator.js';
import { decryptSecret, encryptSecret } from '@/electron/safeCrypto.js';
import {
  getTokensFilePath,
  isValidTokensStructure,
  mergeDiscoveredList,
  upsertCharacterRecord,
  writeTokensFile,
} from '@/backEnd/modules/tokensStorageFunctions.js';

/**
 * Гарантирует наличие валидного tokens.json рядом с settings.json.
 * При отсутствии или повреждении пересоздаёт файл с пустым списком characters.
 *
 * @returns {Promise<{
 *   ok: true,
 *   data: Array<{ name: string, id: number, token: Record<string, unknown> | null }>
 * } | { ok: false, error: string }>} Результат проверки или инициализации.
 */
export async function ensureTokensFile() {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) {
    return pathRes;
  }

  const readRes = await fileReader(pathRes.data);
  if (readRes.ok) {
    const parsedRes = parseJsonObject(readRes.data);
    if (parsedRes.ok && isValidTokensStructure(parsedRes.data)) {
      return { ok: true, data: parsedRes.data.characters };
    }
  }

  await fileDelete(pathRes.data);
  const writeRes = await writeTokensFile(pathRes.data, []);
  if (!writeRes.ok) {
    return writeRes;
  }

  return { ok: true, data: [] };
}

/**
 * Синхронизирует найденных на ПК персонажей с tokens.json.
 *
 * @param {Array<{ charName: string, charId: number }>} discovered - Найденные персонажи.
 * @returns {Promise<{
 *   ok: true,
 *   data: Array<{ name: string, id: number, token: Record<string, unknown> | null }>
 * } | { ok: false, error: string }>} Актуальный список персонажей.
 */
export async function syncDiscoveredCharacters(discovered) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) {
    return pathRes;
  }

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) {
    return currentRes;
  }

  const { merged, hasChanges } = mergeDiscoveredList(
    currentRes.data,
    discovered,
  );
  if (hasChanges) {
    const writeRes = await writeTokensFile(pathRes.data, merged);
    if (!writeRes.ok) {
      return writeRes;
    }
  }

  return { ok: true, data: merged };
}

/**
 * Сохраняет зашифрованные токены персонажа в tokens.json.
 *
 * @param {{ charId: number, charName: string, accessToken: string, refreshToken: string, expiresAt: number }} payload - Данные токена.
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>} Результат сохранения.
 */
export async function saveCharacterTokens(payload) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) {
    return pathRes;
  }

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) {
    return currentRes;
  }

  const encAccess = encryptSecret(payload.accessToken);
  if (!encAccess.ok) {
    return encAccess;
  }

  const encRefresh = encryptSecret(payload.refreshToken);
  if (!encRefresh.ok) {
    return encRefresh;
  }

  const tokenData = {
    accessTokenEnc: encAccess.data,
    refreshTokenEnc: encRefresh.data,
    expiresAt: payload.expiresAt,
  };

  const updatedList = upsertCharacterRecord(currentRes.data, {
    id: payload.charId,
    name: payload.charName,
    token: tokenData,
  });

  return writeTokensFile(pathRes.data, updatedList);
}

/**
 * Сбрасывает токен персонажа в null (например, при отзыве invalid_grant).
 *
 * @param {number} charId - ID персонажа.
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>} Результат обновления.
 */
export async function clearCharacterToken(charId) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) {
    return pathRes;
  }

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) {
    return currentRes;
  }

  const updatedList = currentRes.data.map((item) =>
    item.id === charId ? { ...item, token: null } : item,
  );

  return writeTokensFile(pathRes.data, updatedList);
}

/**
 * Расшифровывает объект token конкретного персонажа.
 *
 * @param {Record<string, unknown> | null} tokenObj - Поле token из записи персонажа.
 * @returns {{ ok: true, data: { accessToken: string, refreshToken: string } } | { ok: false, error: string }} Расшифрованные токены.
 */
export function decryptCharacterToken(tokenObj) {
  if (!tokenObj) {
    return { ok: false, error: 'Токен отсутствует (null)' };
  }

  const accessRes = decryptSecret(tokenObj.accessTokenEnc);
  if (!accessRes.ok) {
    return accessRes;
  }

  const refreshRes = decryptSecret(tokenObj.refreshTokenEnc);
  if (!refreshRes.ok) {
    return refreshRes;
  }

  return {
    ok: true,
    data: { accessToken: accessRes.data, refreshToken: refreshRes.data },
  };
}
