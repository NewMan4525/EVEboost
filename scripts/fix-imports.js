// ./scripts/fix-imports.js
import fs from 'node:fs/promises';
import path from 'node:path';

const SRC_DIR = path.resolve('src');
const TARGET_EXTS = new Set(['.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx']);
const IMPORT_REGEX =
  /((?:import|export)\s+(?:[\s\S]*?\s+from\s+)?['"])(@\/[^'"]+)(['"])/g;

/**
 * Рекурсивно собирает все файлы внутри директории.
 *
 * @param {string} dir - Стартовая директория.
 * @returns {Promise<string[]>} Список абсолютных путей к файлам.
 */
async function collectFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectFiles(fullPath)));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }

  return files;
}

/**
 * Строит карту соответствия: имя файла -> список его алиасов вида @/...
 *
 * @param {string[]} allFiles - Все файлы в src.
 * @returns {Map<string, string[]>} Индекс файлов проекта.
 */
function buildFileIndex(allFiles) {
  const index = new Map();

  for (const absPath of allFiles) {
    const baseName = path.basename(absPath);
    const relPosix = path.relative(SRC_DIR, absPath).split(path.sep).join('/');
    const aliasPath = `@/${relPosix}`;

    const list = index.get(baseName) ?? [];
    list.push(aliasPath);
    index.set(baseName, list);
  }

  return index;
}

/**
 * Проверяет существование файла на диске.
 *
 * @param {string} filePath - Абсолютный путь.
 * @returns {Promise<boolean>} True, если файл существует.
 */
async function fileExists(filePath) {
  try {
    const stat = await fs.stat(filePath);
    return stat.isFile();
  } catch {
    return false;
  }
}

/**
 * Проходит по всем скриптам в src/ и исправляет устаревшие алиасы @/...
 */
async function fixProjectImports() {
  const allFiles = await collectFiles(SRC_DIR);
  const fileIndex = buildFileIndex(allFiles);
  const codeFiles = allFiles.filter((f) =>
    TARGET_EXTS.has(path.extname(f).toLowerCase()),
  );

  let updatedFilesCount = 0;
  let fixedImportsCount = 0;

  for (const filePath of codeFiles) {
    const originalContent = await fs.readFile(filePath, 'utf8');
    let nextContent = originalContent;
    const matches = [...originalContent.matchAll(IMPORT_REGEX)];

    for (const match of matches) {
      const [fullMatch, prefix, importAlias, suffix] = match;
      const relTarget = importAlias.slice(2); // убираем "@/"
      const absTarget = path.join(SRC_DIR, ...relTarget.split('/'));

      if (await fileExists(absTarget)) {
        continue;
      }

      const targetBaseName = path.basename(relTarget);
      const candidates = fileIndex.get(targetBaseName) ?? [];
      const relCurrentFile = path.relative(process.cwd(), filePath);

      if (candidates.length === 1) {
        const resolvedAlias = candidates[0];
        nextContent = nextContent.replace(
          fullMatch,
          `${prefix}${resolvedAlias}${suffix}`,
        );
        fixedImportsCount += 1;
        console.log(
          `[FIXED] ${relCurrentFile}: ${importAlias} -> ${resolvedAlias}`,
        );
      } else if (candidates.length > 1) {
        console.warn(
          `[AMBIGUOUS] ${relCurrentFile}: найдено несколько вариантов для ${importAlias}: ${candidates.join(', ')}`,
        );
      } else {
        console.warn(
          `[MISSING] ${relCurrentFile}: файл не найден в проекте для ${importAlias}`,
        );
      }
    }

    if (nextContent !== originalContent) {
      await fs.writeFile(filePath, nextContent, 'utf8');
      updatedFilesCount += 1;
    }
  }

  console.log(
    `\nГотово. Обновлено файлов: ${updatedFilesCount}, исправлено импортов: ${fixedImportsCount}.`,
  );
}

fixProjectImports().catch((error) => {
  console.error('[fix-imports] Критическая ошибка:', error);
  process.exit(1);
});
