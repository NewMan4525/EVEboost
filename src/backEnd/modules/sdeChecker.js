// ./src/backEnd/modules/sdeChecker.js
import { SDE_ENDPOINTS, SDE_HTTP } from '@/common/constants/esiConstants.js';
import { DEFAULT_SETTINGS } from '@/common/constants/defaultSettings.js';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Формирует прямую ссылку на ZIP-архив JSONL по номеру сборки.
 *
 * @param {number} buildNumber - Номер сборки SDE.
 * @returns {string} Полный URL архива или пустая строка при невалидном номере.
 */
export function buildSdeZipUrl(buildNumber) {
  if (!Number.isInteger(buildNumber) || buildNumber <= 0) {
    return '';
  }
  return `${SDE_ENDPOINTS.ZIP_URL_PREFIX}${buildNumber}${SDE_ENDPOINTS.ZIP_URL_SUFFIX}`;
}

/**
 * Формирует HTTP-заголовки запроса с учётом сохранённого ETag.
 *
 * @param {string} savedEtag - Сохранённый ETag из настроек.
 * @returns {Record<string, string>} Объект заголовков.
 */
function buildRequestHeaders(savedEtag) {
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
function extractBuildNumber(payload) {
  if (!payload || typeof payload !== 'object') {
    return null;
  }

  const rawValue =
    payload.buildNumber ?? payload.build_number ?? payload.version ?? null;
  const parsed = Number(rawValue);

  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

/**
 * Проверяет наличие новой сборки EVE Online Static Data на сервере CCP.
 *
 * @param {{
 *   etag?: string,
 *   buildNumber?: number,
 *   timeoutMs?: number
 * }} [options={}] - Параметры текущей локальной сборки и таймаут запроса.
 * @returns {Promise<{
 *   ok: true,
 *   data: {
 *     hasUpdate: boolean,
 *     buildNumber: number,
 *     etag: string,
 *     zipUrl: string
 *   }
 * } | { ok: false, error: string }>} Результат проверки.
 */
export async function checkLatestSdeBuild(options = {}) {
  const currentEtag = isNonEmptyString(options.etag) ? options.etag.trim() : '';
  const currentBuild = Number.isInteger(options.buildNumber)
    ? options.buildNumber
    : 0;
  const timeoutMs =
    Number.isInteger(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : DEFAULT_SETTINGS.system.esiTimeoutMs;

  try {
    const response = await fetch(SDE_ENDPOINTS.LATEST_URL, {
      headers: buildRequestHeaders(currentEtag),
      signal: AbortSignal.timeout(timeoutMs),
    });

    const responseEtag = response.headers.get('etag')?.trim() ?? currentEtag;

    if (response.status === SDE_HTTP.STATUS_NOT_MODIFIED) {
      return {
        ok: true,
        data: {
          hasUpdate: false,
          buildNumber: currentBuild,
          etag: responseEtag,
          zipUrl: buildSdeZipUrl(currentBuild),
        },
      };
    }

    if (!response.ok) {
      return {
        ok: false,
        error: `Сервер SDE вернул статус HTTP ${response.status}`,
      };
    }

    const body = await response.json();
    const latestBuild = extractBuildNumber(body);

    if (!latestBuild) {
      return {
        ok: false,
        error: 'Не удалось извлечь buildNumber из ответа сервера SDE',
      };
    }

    const hasUpdate = latestBuild !== currentBuild || currentBuild <= 0;
    return {
      ok: true,
      data: {
        hasUpdate,
        buildNumber: latestBuild,
        etag: responseEtag,
        zipUrl: buildSdeZipUrl(latestBuild),
      },
    };
  } catch (error) {
    console.error('[sdeChecker] Ошибка запроса к серверу SDE:', error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Сетевая ошибка при проверке SDE',
    };
  }
}
