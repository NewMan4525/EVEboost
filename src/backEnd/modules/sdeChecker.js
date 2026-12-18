// ./src/backEnd/modules/sdeChecker.js
import { SDE_ENDPOINTS, SDE_HTTP } from '@/common/constants/esiConstants.js';
import {
  buildRequestHeaders,
  extractBuildNumber,
  normalizeCheckOptions,
} from '@/backEnd/modules/sdeCheckerFunctions.js';
import { isPositiveInt } from '@/common/helpers.js';

/**
 * Формирует прямую ссылку на ZIP-архив JSONL по номеру сборки.
 *
 * @param {number} buildNumber - Номер сборки SDE.
 * @returns {string} Полный URL архива или пустая строка при невалидном номере.
 */
export function buildSdeZipUrl(buildNumber) {
  if (!isPositiveInt(buildNumber)) {
    return '';
  }
  return `${SDE_ENDPOINTS.ZIP_URL_PREFIX}${buildNumber}${SDE_ENDPOINTS.ZIP_URL_SUFFIX}`;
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
  const { currentEtag, currentBuild, timeoutMs } =
    normalizeCheckOptions(options);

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
