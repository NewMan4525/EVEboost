// ./scripts/sdeChecker.js
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SDE_HOST = 'sde.evetech.net';
const SDE_LATEST_PATH = '/tranquility/latest/';
const SDE_LATEST_URL = `https://${SDE_HOST}${SDE_LATEST_PATH}`;

const STATIC_HOST = 'developers.eveonline.com';
const CACHE_FILE_PATH = path.resolve(__dirname, '../logs/sde-check.json');
const REQUEST_TIMEOUT_MS = 10000;

/**
 * Формирует прямую ссылку на ZIP-архив JSONL по номеру сборки.
 *
 * @param {number | string} buildNumber - Номер сборки SDE.
 * @returns {string} Полный URL архива.
 */
function buildZipUrl(buildNumber) {
  return `https://${STATIC_HOST}/static-data/tranquility/eve-online-static-data-${buildNumber}-jsonl.zip`;
}

/**
 * Читает ранее сохранённый ETag и метаданные из logs/sde-check.json.
 *
 * @returns {Promise<Record<string, any> | null>} Кэш предыдущей проверки или null.
 */
async function readSavedCache() {
  try {
    const raw = await fs.readFile(CACHE_FILE_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Сохраняет ETag, номер сборки и заголовки ответа в logs/sde-check.json.
 *
 * @param {Record<string, any>} payload - Данные для сохранения.
 */
async function writeSavedCache(payload) {
  await fs.mkdir(path.dirname(CACHE_FILE_PATH), { recursive: true });
  await fs.writeFile(
    CACHE_FILE_PATH,
    JSON.stringify(payload, null, 2),
    'utf-8',
  );
}

/**
 * Запрашивает актуальную сборку SDE и проверяет ETag.
 */
async function checkSdeVersion() {
  const cached = await readSavedCache();
  const headers = {
    Accept: 'application/json',
    'User-Agent': 'eveboost-sde-checker/1.0',
  };

  if (cached?.etag) {
    headers['If-None-Match'] = cached.etag;
    console.log(`[SDE] Найден сохранённый ETag: ${cached.etag}`);
  }

  console.log(`[SDE] Запрос к ${SDE_LATEST_URL} ...`);
  const response = await fetch(SDE_LATEST_URL, {
    headers,
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });

  const responseEtag = response.headers.get('etag');
  const lastModified = response.headers.get('last-modified');

  console.log(`[SDE] HTTP статус: ${response.status} ${response.statusText}`);
  console.log(`[SDE] Response ETag: ${responseEtag ?? 'отсутствует'}`);
  if (lastModified) {
    console.log(`[SDE] Last-Modified: ${lastModified}`);
  }

  if (response.status === 304 && cached) {
    console.log(
      '[SDE] Изменений нет (304 Not Modified). Используем текущую сборку:',
    );
    console.log(`      buildNumber: ${cached.buildNumber}`);
    console.log(`      zipUrl:      ${cached.zipUrl}`);
    return;
  }

  if (!response.ok) {
    throw new Error(`Сервер вернул ошибку HTTP ${response.status}`);
  }

  const data = await response.json();
  const buildNumber =
    data.buildNumber ?? data.build_number ?? data.version ?? null;

  if (!buildNumber) {
    console.log('[SDE] Полный ответ JSON (ключ buildNumber не найден):', data);
    throw new Error('Не удалось извлечь buildNumber из ответа сервера');
  }

  const zipUrl = buildZipUrl(buildNumber);
  const resultPayload = {
    checkedAt: new Date().toISOString(),
    etag: responseEtag,
    lastModified,
    buildNumber,
    release: data.release ?? data.releaseDate ?? null,
    zipUrl,
    rawKeys: Object.keys(data),
  };

  await writeSavedCache(resultPayload);

  console.log('[SDE] Обнаружена актуальная сборка:');
  console.log(`      buildNumber: ${buildNumber}`);
  console.log(`      zipUrl:      ${zipUrl}`);
  console.log(`[SDE] Результат и ETag сохранены в ${CACHE_FILE_PATH}`);
}

checkSdeVersion().catch((error) => {
  console.error('[SDE] Ошибка проверки:', error.message);
  process.exitCode = 1;
});
