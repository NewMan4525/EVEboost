// ./src/backEnd/modules/tokensStorageFunctions.js
import { fileCreate } from '@/OS/fileCreate.js';
import { getWorkDirPath } from '@/common/modules/appState.js';
import { resolveWorkspaceFilePaths } from '@/backEnd/workspaceFiles.js';
import {
  isNonEmptyString,
  isPlainObject,
  isPositiveInt,
} from '@/common/helpers.js';

/**
 * Возвращает полный путь к файлу tokens.json в рабочей директории.
 *
 * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат с путём.
 */
export function getTokensFilePath() {
  const workDir = getWorkDirPath();
  if (!isNonEmptyString(workDir)) {
    return { ok: false, error: 'Рабочая директория не инициализирована' };
  }

  const { tokensPath } = resolveWorkspaceFilePaths(workDir);
  return { ok: true, data: tokensPath };
}

/**
 * Проверяет валидность отдельной записи персонажа в tokens.json.
 *
 * @param {unknown} item - Проверяемый элемент массива.
 * @returns {boolean} True, если запись корректна.
 */
export function isValidCharacterRecord(item) {
  return (
    isPlainObject(item) &&
    isPositiveInt(item.id) &&
    typeof item.name === 'string' &&
    (item.token === null || isPlainObject(item.token))
  );
}

/**
 * Проверяет корневую структуру объекта tokens.json.
 *
 * @param {unknown} parsed - Распарсенный JSON-объект.
 * @returns {boolean} True, если структура валидна.
 */
export function isValidTokensStructure(parsed) {
  return (
    isPlainObject(parsed) &&
    Array.isArray(parsed.characters) &&
    parsed.characters.every(isValidCharacterRecord)
  );
}

/**
 * Сериализует и записывает список персонажей в tokens.json.
 *
 * @param {string} filePath - Путь к файлу tokens.json.
 * @param {Array<{ name: string, id: number, token: Record<string, unknown> | null }>} characters - Список персонажей.
 * @returns {Promise<{ ok: true } | { ok: false, error: string }>} Результат записи.
 */
export async function writeTokensFile(filePath, characters) {
  const content = `${JSON.stringify({ characters }, null, 2)}\n`;
  const created = await fileCreate(filePath, content, { overwrite: true });

  if (!created) {
    return { ok: false, error: 'Ошибка записи tokens.json' };
  }

  return { ok: true };
}

/**
 * Объединяет текущий список персонажей из хранилища с найденными на ПК.
 *
 * @param {Array<{ name: string, id: number, token: Record<string, unknown> | null }>} current - Текущие записи.
 * @param {Array<{ charName: string, charId: number }>} discovered - Найденные персонажи.
 * @returns {{
 *   merged: Array<{ name: string, id: number, token: Record<string, unknown> | null }>,
 *   hasChanges: boolean
 * }} Объединённый список и флаг изменений.
 */
export function mergeDiscoveredList(current, discovered) {
  const byId = new Map(current.map((item) => [item.id, { ...item }]));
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

  return { merged: [...byId.values()], hasChanges };
}

/**
 * Обновляет или добавляет запись персонажа в списке.
 *
 * @param {Array<{ name: string, id: number, token: Record<string, unknown> | null }>} list - Текущий список.
 * @param {{ name: string, id: number, token: Record<string, unknown> | null }} record - Новая запись.
 * @returns {Array<{ name: string, id: number, token: Record<string, unknown> | null }>} Обновлённый массив.
 */
export function upsertCharacterRecord(list, record) {
  const idx = list.findIndex((item) => item.id === record.id);
  if (idx >= 0) {
    const copy = [...list];
    copy[idx] = record;
    return copy;
  }
  return [...list, record];
}
