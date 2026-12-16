// ./src/backEnd/modules/ssoDiscovery.js
import {
  detectDefaultEveSettingsPath,
  findLocalCharacterIds,
} from '@/OS/charsFinder.js';
import { getCharsName } from '@/backEnd/modules/getCharsName.js';
import {
  ensureTokensFile,
  syncDiscoveredCharacters,
} from '@/backEnd/modules/tokensStorage.js';

/**
 * Проверяет tokens.json, находит персонажей на ПК, записывает новых с token: null
 * и возвращает список неавторизованных (!char.token).
 *
 * @param {string} [customPath=''] - Пользовательский путь к папке настроек или пустая строка.
 * @returns {Promise<{
 *   ok: true,
 *   data: {
 *     status: 'new_found' | 'all_authorized' | 'not_found',
 *     unauthorized: Array<{ charName: string, charId: number }>,
 *     allLocal: Array<{ charName: string, charId: number }>,
 *     searchPath: string,
 *   }
 * } | { ok: false, error: string }>}
 */
export async function discoverAndCompareCharacters(customPath = '') {
  const initRes = await ensureTokensFile();
  if (!initRes.ok) return initRes;

  const trimmedPath = typeof customPath === 'string' ? customPath.trim() : '';
  const searchPath = trimmedPath || (await detectDefaultEveSettingsPath());

  const idsRes = await findLocalCharacterIds(searchPath);
  if (!idsRes.ok) return idsRes;

  if (idsRes.data.length === 0) {
    return {
      ok: true,
      data: {
        status: 'not_found',
        unauthorized: [],
        allLocal: [],
        searchPath,
      },
    };
  }

  const namesRes = await getCharsName(idsRes.data);
  const allLocal = namesRes.ok
    ? namesRes.data
    : idsRes.data.map((charId) => ({ charName: `ID ${charId}`, charId }));

  const syncRes = await syncDiscoveredCharacters(allLocal);
  if (!syncRes.ok) return syncRes;

  const localIds = new Set(allLocal.map((c) => c.charId));
  const unauthorized = syncRes.data
    .filter((entry) => localIds.has(entry.id) && !entry.token)
    .map((entry) => ({ charName: entry.name, charId: entry.id }));

  if (unauthorized.length > 0) {
    return {
      ok: true,
      data: { status: 'new_found', unauthorized, allLocal, searchPath },
    };
  }

  return {
    ok: true,
    data: {
      status: 'all_authorized',
      unauthorized: [],
      allLocal,
      searchPath,
    },
  };
}
