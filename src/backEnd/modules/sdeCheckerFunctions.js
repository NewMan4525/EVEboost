// ./src/backEnd/modules/sdeCheckerFunctions.js
import { SDE_HTTP } from '@/common/constants/esiConstants.js';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { isNonEmptyString, isPositiveInt } from '@/common/helpers.js';

/**
 * Нормализует входные параметры проверки SDE, применяя безопасные дефолты.
 *
 * @param {{
 *   etag?: string,
 *   buildNumber?: number,
 *   timeoutMs?: number
 * }} [options={}] - Исходные параметры проверки.
 * @returns {{ currentEtag: string, currentBuild: number, timeoutMs: number }} Нормализованные значения.
 */
export function normalizeCheckOptions(options = {}) {
  const currentEtag = isNonEmptyString(options.etag) ? options.etag.trim() : '';
  const currentBuild = Number.isInteger(options.buildNumber)
    ? options.buildNumber
    : 0;
  const timeoutMs = isPositiveInt(options.timeoutMs)
    ? options.timeoutMs
    : DEFAULT_SETTINGS.system.esiTimeoutMs;

  return { currentEtag, currentBuild, timeoutMs };
}

/**
 * Формирует HTTP-заголовки запроса с учётом сохранённого ETag.
 *
 * @param {string} savedEtag - Сохранённый ETag из настроек.
 * @returns {Record<string, string>} Объект заголовков.
 */
export function buildRequestHeaders(savedEtag) {
  const headers = {
    Accept: SDE_HTTP.ACCEPT_HEADER,
    'User-Agent': SDE_HTTP.USER_AGENT,
  };

  if (isNonEmptyString(savedEtag)) {
    headers['If-None-Match'] = savedEtag.trim();
  }

  return headers;
}

/**
 * Извлекает целочисленный номер сборки из JSON-ответа сервера.
 *
 * @param {unknown} payload - Тело ответа сервера.
 * @returns {number | null} Валидный номер сборки или null.
 */
export function extractBuildNumber(payload) {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const rawValue =
    payload.buildNumber ?? payload.build_number ?? payload.version ?? null;
  const parsed = Number(rawValue);

  return isPositiveInt(parsed) ? parsed : null;
}
