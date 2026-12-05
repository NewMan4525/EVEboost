// ./scripts/add-path-comment.js
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function findProjectRoot(startUrl) {
    let dir = path.dirname(fileURLToPath(startUrl));
    while (dir !== path.parse(dir).root) {
        if (fs.existsSync(path.join(dir, 'package.json'))) return dir;
        dir = path.dirname(dir);
    }
    return process.cwd();
}

const ROOT_DIR = findProjectRoot(import.meta.url);

const DEFAULT_DIRS = ['src', 'scripts'];
const IGNORE_DIRS = new Set([
    'node_modules',
    'dist',
    'build',
    '.webpack',
    '.git',
    'libs',
    'logs',
]);
const JS_EXTENSIONS = ['.js', '.ts', '.jsx', '.tsx', '.mjs', '.cjs'];

const dirsPattern = DEFAULT_DIRS.map((d) =>
    d.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
).join('|');

const FILE_CONFIGS = {
    js: {
        format: (p) => `// ./${p}\n`,
        clearRegex: new RegExp(
            `^(\\/\\/\\s*\\.?\\/?(?:${dirsPattern})\\/.*\\r?\\n)+`,
            'i',
        ),
    },
    css: {
        format: (p) => `/* ./${p} */\n`,
        clearRegex: new RegExp(
            `^(\\/\\*\\s*\\.?\\/?(?:${dirsPattern})\\/.*\\*\\/\\s*\\r?\\n)+`,
            'i',
        ),
    },
    html: {
        format: (p) => `<!-- ./${p} -->\n`,
        clearRegex: new RegExp(
            `^(<!--\\s*\\.?\\/?(?:${dirsPattern})\\/.*-->\\s*\\r?\\n)+`,
            'i',
        ),
    },
    hash: {
        format: (p) => `# ./${p}\n`,
        clearRegex: new RegExp(
            `^(#\\s*\\.?\\/?(?:${dirsPattern})\\/.*\\r?\\n)+`,
            'i',
        ),
    },
};

const EXT_MAP = {
    '.js': FILE_CONFIGS.js,
    '.ts': FILE_CONFIGS.js,
    '.jsx': FILE_CONFIGS.js,
    '.tsx': FILE_CONFIGS.js,
    '.mjs': FILE_CONFIGS.js,
    '.cjs': FILE_CONFIGS.js,
    '.css': FILE_CONFIGS.css,
    '.scss': FILE_CONFIGS.css,
    '.sass': FILE_CONFIGS.css,
    '.html': FILE_CONFIGS.html,
    '.xml': FILE_CONFIGS.html,
    '.py': FILE_CONFIGS.hash,
    '.sh': FILE_CONFIGS.hash,
    '.yml': FILE_CONFIGS.hash,
    '.yaml': FILE_CONFIGS.hash,
};

function buildFileIndex() {
    const index = new Map();

    function scan(dir) {
        if (!fs.existsSync(dir)) return;
        let items;
        try {
            items = fs.readdirSync(dir);
        } catch {
            return;
        }

        for (const item of items) {
            if (IGNORE_DIRS.has(item)) continue;
            const full = path.join(dir, item);
            try {
                if (fs.statSync(full).isDirectory()) {
                    scan(full);
                } else {
                    const list = index.get(item) || [];
                    list.push(full);
                    index.set(item, list);
                }
            } catch {}
        }
    }

    DEFAULT_DIRS.forEach((d) => scan(path.join(ROOT_DIR, d)));
    return index;
}

function targetExistsWithExtensions(resolvedPath) {
    if (fs.existsSync(resolvedPath)) return true;
    return JS_EXTENSIONS.some((ext) => fs.existsSync(resolvedPath + ext));
}

function fixBrokenImports(content, currentFilePath, fileIndex) {
    const currentDir = path.dirname(currentFilePath);

    return content.replace(
        /(from\s+['"]|import\s*\(\s*['"])(\.\.?\/[^'"]+)(['"])/g,
        (fullMatch, prefix, importPath, suffix) => {
            const resolvedTarget = path.resolve(currentDir, importPath);
            if (targetExistsWithExtensions(resolvedTarget)) return fullMatch;

            const rawName = path.basename(importPath);
            const hasExt = path.extname(rawName) !== '';

            let candidates = hasExt ? fileIndex.get(rawName) : null;
            if (!candidates && !hasExt) {
                for (const ext of JS_EXTENSIONS) {
                    const found = fileIndex.get(rawName + ext);
                    if (found?.length === 1) {
                        candidates = found;
                        break;
                    }
                }
            }

            if (candidates && candidates.length === 1) {
                let newRel = path
                    .relative(currentDir, candidates[0])
                    .replace(/\\/g, '/');
                if (!newRel.startsWith('.')) newRel = `./${newRel}`;
                return `${prefix}${newRel}${suffix}`;
            }

            return fullMatch;
        },
    );
}

function processSingleFile(targetPath, fileIndex = null) {
    const fullPath = path.resolve(ROOT_DIR, targetPath);
    if (!fs.existsSync(fullPath)) return;

    let stats;
    try {
        stats = fs.statSync(fullPath);
    } catch {
        return;
    }

    if (stats.isDirectory()) return;

    const ext = path.extname(fullPath).toLowerCase();
    const config = EXT_MAP[ext];
    if (!config) return;

    try {
        const originalContent = fs.readFileSync(fullPath, 'utf8');
        let content = originalContent;

        const relPath = path.relative(ROOT_DIR, fullPath).replace(/\\/g, '/');
        const headerComment = config.format(relPath);

        let shebang = '';
        if (content.startsWith('#!')) {
            const firstNewline = content.indexOf('\n');
            if (firstNewline !== -1) {
                shebang = content.slice(0, firstNewline + 1);
                content = content.slice(firstNewline + 1);
            }
        }

        content = content.replace(config.clearRegex, '');

        if (JS_EXTENSIONS.includes(ext)) {
            const idx = fileIndex || buildFileIndex();
            content = fixBrokenImports(content, fullPath, idx);
        }

        const finalContent = shebang + headerComment + content;
        if (finalContent === originalContent) return;

        fs.writeFileSync(fullPath, finalContent, 'utf8');
        console.log(`[add-path-comment] Обновлен файл: ./${relPath}`);
    } catch (err) {
        console.error(
            `[add-path-comment] Не удалось обработать ${targetPath}:`,
            err.message,
        );
    }
}

function processTarget(targetPath, fileIndex = null) {
    const fullPath = path.resolve(ROOT_DIR, targetPath);
    if (!fs.existsSync(fullPath)) return;

    let stats;
    try {
        stats = fs.statSync(fullPath);
    } catch {
        return;
    }

    if (stats.isDirectory()) {
        const dirName = path.basename(fullPath);
        if (IGNORE_DIRS.has(dirName)) return;

        let items;
        try {
            items = fs.readdirSync(fullPath);
        } catch {
            return;
        }

        const idx = fileIndex || buildFileIndex();
        for (const item of items) {
            processTarget(path.join(fullPath, item), idx);
        }
    } else {
        processSingleFile(fullPath, fileIndex);
    }
}

function startWatchers(watchDirs) {
    const validDirs = watchDirs.filter((dir) => {
        const fullDir = path.resolve(ROOT_DIR, dir);
        if (!fs.existsSync(fullDir)) {
            console.warn(
                `[add-path-comment] Папка не найдена и пропущена: ./${dir}`,
            );
            return false;
        }
        return true;
    });

    if (validDirs.length === 0) {
        console.error(
            '[add-path-comment] Ни одна из указанных папок не найдена.',
        );
        process.exit(1);
    }

    const timeouts = new Map();
    const initialIndex = buildFileIndex();

    validDirs.forEach((watchDir) => {
        const fullWatchDir = path.resolve(ROOT_DIR, watchDir);

        console.log(
            `[add-path-comment] Первичная проверка папки ./${watchDir}...`,
        );
        processTarget(fullWatchDir, initialIndex);

        try {
            const watcher = fs.watch(
                fullWatchDir,
                { recursive: true },
                (eventType, filename) => {
                    if (!filename || eventType !== 'rename') return;

                    const fullPath = path.join(fullWatchDir, filename);
                    if (!fs.existsSync(fullPath)) return;

                    if (timeouts.has(fullPath)) {
                        clearTimeout(timeouts.get(fullPath));
                    }

                    const timer = setTimeout(() => {
                        processTarget(fullPath, buildFileIndex());
                        timeouts.delete(fullPath);
                    }, 100);

                    timeouts.set(fullPath, timer);
                },
            );

            watcher.on('error', (error) => {
                console.error(
                    `[add-path-comment] Ошибка watcher для ./${watchDir}:`,
                    error.message,
                );
            });

            console.log(
                `[add-path-comment] Отслеживание изменений запущено: ./${watchDir}...`,
            );
        } catch (error) {
            console.error(
                `[add-path-comment] Не удалось запустить watcher для ./${watchDir}:`,
                error.message,
            );
        }
    });
}

const args = process.argv.slice(2);
const isWatchMode = args.includes('--watch') || args.includes('-w');
const targetPaths = args.filter((arg) => arg !== '--watch' && arg !== '-w');

if (isWatchMode) {
    const watchTargets = targetPaths.length > 0 ? targetPaths : DEFAULT_DIRS;
    startWatchers(watchTargets);
} else if (targetPaths.length > 0) {
    const idx = buildFileIndex();
    targetPaths.forEach((p) => processTarget(p, idx));
} else {
    const existingDefaults = DEFAULT_DIRS.filter((dir) =>
        fs.existsSync(path.resolve(ROOT_DIR, dir)),
    );

    if (existingDefaults.length > 0) {
        console.log(
            `[add-path-comment] Сканируем папки: ${existingDefaults.join(', ')}...`,
        );
        const idx = buildFileIndex();
        existingDefaults.forEach((dir) => processTarget(dir, idx));
    } else {
        console.log('[add-path-comment] Сканируем корень проекта...');
        processTarget('.', buildFileIndex());
    }
}
