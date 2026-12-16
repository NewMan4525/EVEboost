// ./src/backEnd/modules/settingsValidator.js
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function validateAgainstSchema(target, schema, prefix = '') {
  for (const [key, expectedValue] of Object.entries(schema)) {
    const fieldPath = prefix ? `${prefix}.${key}` : key;
    if (!(key in target)) {
      return {
        ok: false,
        error: `Отсутствует обязательный ключ: ${fieldPath}`,
      };
    }
    const actualValue = target[key];
    if (isPlainObject(expectedValue)) {
      if (!isPlainObject(actualValue)) {
        return {
          ok: false,
          error: `Поле ${fieldPath} должно быть объектом`,
        };
      }
      const nested = validateAgainstSchema(
        actualValue,
        expectedValue,
        fieldPath,
      );
      if (!nested.ok) return nested;
    } else if (typeof actualValue !== typeof expectedValue) {
      return { ok: false, error: `Некорректный тип поля: ${fieldPath}` };
    }
  }
  return { ok: true };
}

/**
 * Валидирует структуру пользовательских настроек (settings.json).
 *
 * @param {unknown} data - Распарсенный объект из settings.json.
 * @returns {{ ok: true, data: Record<string, any> } | { ok: false, error: string }} Результат.
 */
export function validateUserSettings(data) {
  if (!isPlainObject(data)) {
    return {
      ok: false,
      error: 'Некорректная корневая структура settings.json',
    };
  }

  const schemaCheck = validateAgainstSchema(data, DEFAULT_SETTINGS);
  if (!schemaCheck.ok) return schemaCheck;

  if (
    !Number.isInteger(data.system.countTryLoadZip) ||
    data.system.countTryLoadZip < 0
  ) {
    return {
      ok: false,
      error: 'Поле system.countTryLoadZip должно быть целым числом >= 0',
    };
  }

  return { ok: true, data };
}
