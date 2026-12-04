// ./scripts/get-list-tree.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

function findProjectRoot(startUrl) {
    let dir = path.dirname(fileURLToPath(startUrl));
    while (dir !== path.parse(dir).root) {
        if (fs.existsSync(path.join(dir, 'package.json'))) return dir;
        dir = path.dirname(dir);
    }
    return process.cwd();
}

const ROOT_DIR = findProjectRoot(import.meta.url);
const IGNORE_LIST = ['node_modules', 'dist', '.git', 'logs'];
const OUTPUT_FILE = 'project-structure.txt';

function generateTree(dir, prefix = '') {
    let result = '';

    const files = fs
        .readdirSync(dir)
        .filter((file) => !IGNORE_LIST.includes(file));

    files.forEach((file, index) => {
        const filePath = path.join(dir, file);
        const isDirectory = fs.statSync(filePath).isDirectory();
        const isLast = index === files.length - 1;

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

const logsDir = path.join(ROOT_DIR, 'logs');
const outputPath = path.join(logsDir, OUTPUT_FILE);

fs.mkdirSync(logsDir, { recursive: true });

const treeContent = `Структура проекта:\n${generateTree(ROOT_DIR)}`;
fs.writeFileSync(outputPath, treeContent, 'utf-8');

console.log(`Готово! Структура проекта сохранена в файл: logs/${OUTPUT_FILE}`);
