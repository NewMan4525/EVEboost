// ./src/OS/pathFinder.js
import fs from 'node:fs';
import path from 'node:path';
import { isNonEmptyString } from '@/common/helpers.js';

/**
 * Возвращает стартовую директорию по умолчанию (совместимо с CJS-бандлом Webpack).
 *
 * @returns {string} Абсолютный путь к стартовой директории.
 */
function getDefaultBaseDir() {
  if (typeof __dirname !== 'undefined' && isNonEmptyString(__dirname)) {
    return __dirname;
  }

  return process.cwd();
}

/**
 * Поднимается вверх от пути внутри asar/бандла до реальной директории программы.
 *
 * @param {string} targetPath - Исходный путь.
 * @returns {string} Физический путь к папке приложения.
 */
function resolvePhysicalAppDir(targetPath) {
  let current = path.resolve(targetPath);
  const exeDir = path.dirname(process.execPath);
  const isDevBinary =
    path.basename(process.execPath).toLowerCase() === 'electron.exe';

  while (current !== path.parse(current).root) {
    const base = path.basename(current).toLowerCase();

    if (base.endsWith('.asar') || base === 'resources') {
      const parent = path.dirname(current);
      return isDevBinary ? parent : exeDir;
    }

    if (isDevBinary && fs.existsSync(path.join(current, 'package.json'))) {
      return current;
    }

    current = path.dirname(current);
  }

  return exeDir;
}

/**
 * Определяет абсолютный путь к корневой директории приложения на диске,
 * независимо от того, в какую папку пользователь поместил программу.
 *
 * @param {{ basePath?: string }} [options={}] - Опциональный базовый путь (DI).
 * @returns {{ ok: true, data: string } | { ok: false, error: string }} Результат поиска пути.
 */
export function pathFinder(options = {}) {
  try {
    const candidate = isNonEmptyString(options.basePath)
      ? options.basePath
      : getDefaultBaseDir();

    const resolvedDir = resolvePhysicalAppDir(candidate);

    if (!resolvedDir || !fs.existsSync(resolvedDir)) {
      return {
        ok: false,
        error: 'Не удалось определить существующую директорию приложения',
      };
    }

    return { ok: true, data: resolvedDir };
  } catch (error) {
    console.error('[OS:pathFinder] Ошибка определения пути приложения:', error);
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : 'Неизвестная ошибка поиска пути',
    };
  }
}
