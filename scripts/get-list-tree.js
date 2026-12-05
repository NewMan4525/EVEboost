// ./scripts/get-list-tree.js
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
const IGNORE_LIST = new Set([
    'node_modules',
    'dist',
    '.webpack',
    '.git',
    'logs',
]);
const OUTPUT_FILE = 'project-structure.txt';

/**
 * Рекурсивно формирует строковое дерево директорий и файлов.
 *
 * @param {string} dir - Текущая директория для обхода.
 * @param {string} [prefix=''] - Отступ для отрисовки веток.
 * @returns {string}
 */
function generateTree(dir, prefix = '') {
    let result = '';
    let items = [];

    try {
        items = fs
            .readdirSync(dir)
            .filter((file) => !IGNORE_LIST.has(file))
            .sort((a, b) => a.localeCompare(b));
    } catch (error) {
        console.error(
            `[get-list-tree] Ошибка чтения директории ${dir}:`,
            error.message,
        );
        return result;
    }

    items.forEach((file, index) => {
        const filePath = path.join(dir, file);
        const isLast = index === items.length - 1;
        let isDirectory = false;

        try {
            isDirectory = fs.statSync(filePath).isDirectory();
        } catch {
            return;
        }

        result += `${prefix}${isLast ? '└── ' : '├── '}${file}\n`;

        if (isDirectory) {
            result += generateTree(
                filePath,
                prefix + (isLast ? '    ' : '│   '),
            );
        }
    });

    return result;
}

try {
    const logsDir = path.join(ROOT_DIR, 'logs');
    const outputPath = path.join(logsDir, OUTPUT_FILE);

    fs.mkdirSync(logsDir, { recursive: true });

    const treeContent = `Структура проекта:\n${generateTree(ROOT_DIR)}`;
    fs.writeFileSync(outputPath, treeContent, 'utf-8');

    console.log(
        `[get-list-tree] Готово! Структура сохранена в: logs/${OUTPUT_FILE}`,
    );
} catch (error) {
    console.error(
        '[get-list-tree] Критическая ошибка генерации дерева:',
        error.message,
    );
    process.exit(1);
}
