// ./src/backEnd/modules/tokensStorage.js
import fs from 'node:fs/promises';
import { getWorkDirPath } from '@/common/modules/appState.js';
import { resolveWorkspaceFilePaths } from '@/backEnd/modules/workspaceFiles.js';
import { decryptSecret, encryptSecret } from '@/electron/safeCrypto.js';
import { isNonEmptyString } from '@/common/helpers.js';

function getTokensFilePath() {
  const workDir = getWorkDirPath();
  if (!isNonEmptyString(workDir)) {
    return { ok: false, error: 'Рабочая директория не инициализирована' };
  }

  const { tokensPath } = resolveWorkspaceFilePaths(workDir);
  return { ok: true, data: tokensPath };
}

function isValidCharacterRecord(item) {
  return (
    Boolean(item) &&
    typeof item === 'object' &&
    !Array.isArray(item) &&
    Number.isInteger(item.id) &&
    item.id > 0 &&
    typeof item.name === 'string' &&
    (item.token === null || typeof item.token === 'object')
  );
}

function isValidTokensStructure(parsed) {
  return (
    Boolean(parsed) &&
    typeof parsed === 'object' &&
    !Array.isArray(parsed) &&
    Array.isArray(parsed.characters) &&
    parsed.characters.every(isValidCharacterRecord)
  );
}

async function writeTokensFile(filePath, characters) {
  const payload = { characters };
  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

/**
 * Гарантирует наличие валидного tokens.json рядом с settings.json.
 * Если файл отсутствует или повреждён — пересоздаёт с пустым массивом characters.
 *
 * @returns {Promise<{
 *   ok: true,
 *   data: Array<{ name: string, id: number, token: Record<string, any> | null }>
 * } | { ok: false, error: string }>}
 */
export async function ensureTokensFile() {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) return pathRes;

  try {
    const raw = await fs.readFile(pathRes.data, 'utf8');
    const parsed = JSON.parse(raw);
    if (!isValidTokensStructure(parsed)) {
      throw new Error('Некорректная структура tokens.json');
    }
    return { ok: true, data: parsed.characters };
  } catch {
    try {
      await fs.rm(pathRes.data, { force: true });
      await writeTokensFile(pathRes.data, []);
      return { ok: true, data: [] };
    } catch (writeErr) {
      return {
        ok: false,
        error:
          writeErr instanceof Error
            ? writeErr.message
            : 'Ошибка создания tokens.json',
      };
    }
  }
}

/**
 * Синхронизирует найденных на ПК персонажей с tokens.json (новым ставит token: null).
 *
 * @param {Array<{ charName: string, charId: number }>} discovered - Найденные на ПК персонажи.
 * @returns {Promise<{
 *   ok: true,
 *   data: Array<{ name: string, id: number, token: Record<string, any> | null }>
 * } | { ok: false, error: string }>}
 */
export async function syncDiscoveredCharacters(discovered) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) return pathRes;

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) return currentRes;

  const byId = new Map(currentRes.data.map((item) => [item.id, item]));
  let hasChanges = false;

  for (const char of discovered) {
    const existing = byId.get(char.charId);
    if (!existing) {
      byId.set(char.charId, {
        name: char.charName,
        id: char.charId,
        token: null,
      });
      hasChanges = true;
    } else if (existing.name !== char.charName) {
      existing.name = char.charName;
      hasChanges = true;
    }
  }

  const merged = [...byId.values()];
  if (hasChanges) {
    try {
      await writeTokensFile(pathRes.data, merged);
    } catch (error) {
      return {
        ok: false,
        error:
          error instanceof Error ? error.message : 'Ошибка записи tokens.json',
      };
    }
  }

  return { ok: true, data: merged };
}

/**
 * Сохраняет зашифрованные токены персонажа в tokens.json.
 *
 * @param {{ charId: number, charName: string, accessToken: string, refreshToken: string, expiresAt: number }} payload
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
 */
export async function saveCharacterTokens(payload) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) return pathRes;

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) return currentRes;

  const encAccess = encryptSecret(payload.accessToken);
  if (!encAccess.ok) return encAccess;

  const encRefresh = encryptSecret(payload.refreshToken);
  if (!encRefresh.ok) return encRefresh;

  const tokenData = {
    accessTokenEnc: encAccess.data,
    refreshTokenEnc: encRefresh.data,
    expiresAt: payload.expiresAt,
  };

  const list = [...currentRes.data];
  const idx = list.findIndex((item) => item.id === payload.charId);
  if (idx >= 0) {
    list[idx] = {
      name: payload.charName,
      id: payload.charId,
      token: tokenData,
    };
  } else {
    list.push({
      name: payload.charName,
      id: payload.charId,
      token: tokenData,
    });
  }

  try {
    await writeTokensFile(pathRes.data, list);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : 'Ошибка записи tokens.json',
    };
  }
}

/**
 * Сбрасывает токен персонажа в null (например, при отзыве invalid_grant).
 *
 * @param {number} charId - ID персонажа.
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>}
 */
export async function clearCharacterToken(charId) {
  const pathRes = getTokensFilePath();
  if (!pathRes.ok) return pathRes;

  const currentRes = await ensureTokensFile();
  if (!currentRes.ok) return currentRes;

  const list = currentRes.data.map((item) =>
    item.id === charId ? { ...item, token: null } : item,
  );

  try {
    await writeTokensFile(pathRes.data, list);
    return { ok: true };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Ошибка обновления tokens.json',
    };
  }
}

/**
 * Расшифровывает объект token конкретного персонажа.
 *
 * @param {Record<string, any> | null} tokenObj - Поле token из записи персонажа.
 * @returns {{ ok: true, data: { accessToken: string, refreshToken: string } } | { ok: false, error: string }}
 */
export function decryptCharacterToken(tokenObj) {
  if (!tokenObj) {
    return { ok: false, error: 'Токен отсутствует (null)' };
  }
  const accessRes = decryptSecret(tokenObj.accessTokenEnc);
  if (!accessRes.ok) return accessRes;
  const refreshRes = decryptSecret(tokenObj.refreshTokenEnc);
  if (!refreshRes.ok) return refreshRes;
  return {
    ok: true,
    data: { accessToken: accessRes.data, refreshToken: refreshRes.data },
  };
}
