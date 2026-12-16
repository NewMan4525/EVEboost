// ./src/backEnd/modules/getCharsName.js
import { ESI_API, SDE_HTTP } from '@/common/constants/esiConstants.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Преобразует ответ ESI /universe/names/ в формат [{ charName, charId }].
 *
 * @param {unknown} payload - Сырой JSON-ответ от ESI.
 * @returns {Array<{ charName: string, charId: number }>} Список персонажей.
 */
function mapEsiCharacters(payload) {
  if (!Array.isArray(payload)) {
    return [];
  }

  return payload
    .filter(
      (item) =>
        item &&
        item.category === ESI_API.CHARACTER_CATEGORY &&
        Number.isInteger(item.id) &&
        isNonEmptyString(item.name),
    )
    .map((item) => ({
      charName: item.name.trim(),
      charId: item.id,
    }));
}

/**
 * Получает имена персонажей по массиву их ID через публичный эндпоинт ESI.
 *
 * @param {number[]} charIds - Массив уникальных ID персонажей.
 * @param {number} [timeoutMs=ESI_API.DEFAULT_TIMEOUT_MS] - Таймаут запроса в мс.
 * @returns {Promise<{
 *   ok: true,
 *   data: Array<{ charName: string, charId: number }>
 * } | { ok: false, error: string }>} Результат запроса имён.
 */
export async function getCharsName(
  charIds,
  timeoutMs = ESI_API.DEFAULT_TIMEOUT_MS,
) {
  if (!Array.isArray(charIds) || charIds.length === 0) {
    return { ok: true, data: [] };
  }

  const validIds = [...new Set(charIds)].filter(
    (id) => Number.isInteger(id) && id > 0,
  );

  if (validIds.length === 0) {
    return { ok: true, data: [] };
  }

  try {
    const response = await fetch(ESI_API.NAMES_URL, {
      method: 'POST',
      headers: {
        Accept: SDE_HTTP.ACCEPT_HEADER,
        'Content-Type': SDE_HTTP.ACCEPT_HEADER,
        'User-Agent': SDE_HTTP.USER_AGENT,
      },
      body: JSON.stringify(validIds),
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!response.ok) {
      return { ok: false, error: `ESI HTTP ${response.status}` };
    }

    const rawData = await response.json();
    return { ok: true, data: mapEsiCharacters(rawData) };
  } catch (error) {
    console.error(
      '[backEnd:getCharsName] Ошибка запроса имён персонажей:',
      error,
    );
    return {
      ok: false,
      error:
        error instanceof Error ? error.message : 'Ошибка получения имён из ESI',
    };
  }
}
