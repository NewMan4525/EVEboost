// ./scripts/aiKit.js
import fs from 'node:fs';
import path from 'node:path';

/**
 * Список относительных путей файлов для включения в контекст.
 * @type {string[]}
 */
const PROJECT_FILES = [];

const DEFAULT_FILES = [].concat(PROJECT_FILES);

/**
 * Настройки выходного бандла.
 * @type {{ dirName: string, bundleName: string }}
 */
const OUTPUT_CONFIG = {
    dirName: 'aiKit',
    bundleName: 'context.md',
};

/**
 * Разбирает аргументы командной строки (имя бандла и список файлов).
 *
 * @param {string[]} [argv=process.argv.slice(2)] - Аргументы CLI.
 * @returns {{ bundleName: string, files: string[] }} Конфигурация сборки.
 */
function parseCliArgs(argv = process.argv.slice(2)) {
    let bundleName = OUTPUT_CONFIG.bundleName;
    let onlyCustom = false;
    const extraFiles = [];

    for (const arg of argv) {
        if (arg === '--only') {
            onlyCustom = true;
        } else if (arg.startsWith('--out=')) {
            bundleName = arg.slice(6).trim() || OUTPUT_CONFIG.bundleName;
        } else if (!arg.startsWith('-')) {
            extraFiles.push(arg);
        }
    }

    const base = onlyCustom ? [] : DEFAULT_FILES;
    const files = [...new Set([...base, ...extraFiles])];
    return { bundleName, files };
}

/**
 * Сжимает содержимое файла в зависимости от его расширения для экономии токенов.
 *
 * @param {string} filePath - Путь к файлу.
 * @param {string} rawContent - Исходный текст файла.
 * @returns {string} Оптимизированный текст.
 */
function compactContent(filePath, rawContent) {
    const ext = path.extname(filePath).toLowerCase();

    if (ext === '.json') {
        try {
            return JSON.stringify(JSON.parse(rawContent));
        } catch {
            return rawContent.replace(/^\s+/gm, '');
        }
    }

    return rawContent.replace(/\n{3,}/g, '\n\n').trim();
}

/**
 * Читает файл и формирует компактный Markdown-блок.
 *
 * @param {string} rootDir - Корень проекта.
 * @param {string} relPath - Относительный путь к файлу.
 * @returns {string | null} Блок в формате Markdown или null.
 */
function formatFileSection(rootDir, relPath) {
    try {
        const srcPath = path.resolve(rootDir, relPath);
        if (!fs.existsSync(srcPath) || !fs.statSync(srcPath).isFile()) {
            console.warn(`[aiKit] Пропущен (не найден): ${relPath}`);
            return null;
        }

        const cleanPath = relPath.replace(/^\.\//, '').replaceAll('\\', '/');
        const ext = path.extname(cleanPath).slice(1).toLowerCase() || 'txt';
        const body = compactContent(
            cleanPath,
            fs.readFileSync(srcPath, 'utf8'),
        );

        if (ext === 'md') {
            return `### ${cleanPath}\n${body}`;
        }

        return `### ${cleanPath}\n\`\`\`${ext}\n${body}\n\`\`\``;
    } catch (error) {
        console.error(`[aiKit] Ошибка чтения ${relPath}:`, error.message);
        return null;
    }
}

/**
 * Собирает файлы проекта в компактный бандл aiKit/<bundleName>.
 *
 * @param {string[]} [files=DEFAULT_FILES] - Список относительных путей.
 * @param {string} [bundleName=OUTPUT_CONFIG.bundleName] - Имя выходного файла.
 * @returns {{ ok: boolean, included: number, total: number }} Итог сборки.
 */
export function buildAiKit(
    files = DEFAULT_FILES,
    bundleName = OUTPUT_CONFIG.bundleName,
) {
    const rootDir = process.cwd();
    const outDir = path.resolve(rootDir, OUTPUT_CONFIG.dirName);

    try {
        fs.mkdirSync(outDir, { recursive: true });
    } catch (error) {
        console.error(
            `[aiKit] Ошибка создания папки ${outDir}:`,
            error.message,
        );
        return { ok: false, included: 0, total: files.length };
    }

    const sections = files
        .map((file) => formatFileSection(rootDir, file))
        .filter(Boolean);
    const bundlePath = path.join(outDir, bundleName);

    fs.writeFileSync(bundlePath, `${sections.join('\n')}\n`, 'utf8');
    console.log(
        `[aiKit] Готово: ${sections.length}/${files.length} файлов -> ${OUTPUT_CONFIG.dirName}/${bundleName}`,
    );

    return {
        ok: sections.length === files.length,
        included: sections.length,
        total: files.length,
    };
}

const cliOptions = parseCliArgs();
buildAiKit(cliOptions.files, cliOptions.bundleName);

