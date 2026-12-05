// ./scripts/folderWatcher.js
import fs from 'node:fs';
import os from 'node:os';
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

const TARGET_DIR = path.join(
    os.homedir(),
    'AppData',
    'Local',
    'CCP',
    'EVE',
    'c_ccp_eve_tq_tranquility',
    'cache',
);
const targetFolderName = path.basename(TARGET_DIR);

const BACKUP_DIR = path.join(ROOT_DIR, 'logs', `${targetFolderName}LogCopy`);
const LOG_FILE = path.join(ROOT_DIR, 'logs', 'folderWatcher.log');

const state = new Map();

function getTimestamp() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    return `[${date} ${time}]`;
}

function writeLog(message) {
    const line = `${getTimestamp()} ${message}\n`;
    try {
        fs.appendFileSync(LOG_FILE, line, 'utf-8');
    } catch (error) {
        console.error('[folderWatcher] Ошибка записи лога:', error.message);
    }
    console.log(line.trim());
}

function formatLogPath(relPath) {
    const normalized = relPath.split(path.sep).join('/');
    return normalized ? `${targetFolderName}/${normalized}` : targetFolderName;
}

function backupFile(relPath) {
    const src = path.join(TARGET_DIR, relPath);
    const dest = path.join(BACKUP_DIR, relPath);
    try {
        if (fs.existsSync(src)) {
            fs.mkdirSync(path.dirname(dest), { recursive: true });
            fs.copyFileSync(src, dest);
        }
    } catch {
        // Игнорируем временную блокировку файла клиентом игры
    }
}

function backupFolder(relPath) {
    const dest = path.join(BACKUP_DIR, relPath);
    try {
        fs.mkdirSync(dest, { recursive: true });
    } catch {}
}

function scanDirectory(currentDir, baseDir = TARGET_DIR) {
    const results = new Map();
    if (!fs.existsSync(currentDir)) return results;

    let items;
    try {
        items = fs.readdirSync(currentDir);
    } catch {
        return results;
    }

    for (const item of items) {
        const fullPath = path.join(currentDir, item);
        const relPath = path.relative(baseDir, fullPath);

        try {
            const stats = fs.statSync(fullPath);
            if (stats.isDirectory()) {
                results.set(relPath, {
                    isDirectory: true,
                    mtimeMs: stats.mtimeMs,
                });
                const subResults = scanDirectory(fullPath, baseDir);
                for (const [k, v] of subResults) {
                    results.set(k, v);
                }
            } else {
                results.set(relPath, {
                    isDirectory: false,
                    mtimeMs: stats.mtimeMs,
                });
            }
        } catch {}
    }
    return results;
}

function init() {
    if (!fs.existsSync(TARGET_DIR)) {
        console.error(
            `[folderWatcher] Целевая папка не найдена -> ${TARGET_DIR}`,
        );
        process.exit(1);
    }

    try {
        fs.mkdirSync(path.dirname(LOG_FILE), { recursive: true });
        if (!fs.existsSync(LOG_FILE)) {
            fs.writeFileSync(LOG_FILE, '', 'utf-8');
        }

        fs.mkdirSync(BACKUP_DIR, { recursive: true });

        const initialScan = scanDirectory(TARGET_DIR);
        for (const [relPath, info] of initialScan) {
            state.set(relPath, info);
            if (info.isDirectory) {
                backupFolder(relPath);
            } else {
                backupFile(relPath);
            }
        }

        console.log(`[folderWatcher] Отслеживание запущено: ${TARGET_DIR}`);
        console.log(`[folderWatcher] Копия сохраняется в: ${BACKUP_DIR}`);
        console.log(`[folderWatcher] Логи пишутся в: ${LOG_FILE}`);
    } catch (error) {
        console.error('[folderWatcher] Ошибка инициализации:', error.message);
        process.exit(1);
    }
}

function checkChanges() {
    try {
        const currentScan = scanDirectory(TARGET_DIR);

        for (const [relPath, info] of currentScan) {
            const oldInfo = state.get(relPath);
            const formattedPath = formatLogPath(relPath);

            if (!oldInfo) {
                state.set(relPath, info);
                if (info.isDirectory) {
                    writeLog(`spawn folder ${formattedPath}`);
                    backupFolder(relPath);
                } else {
                    writeLog(`spawn file ${formattedPath}`);
                    backupFile(relPath);
                }
            } else if (!info.isDirectory && info.mtimeMs !== oldInfo.mtimeMs) {
                state.set(relPath, info);
                writeLog(`change file ${formattedPath}`);
                backupFile(relPath);
            }
        }

        const deletedPaths = [];
        for (const [relPath, oldInfo] of state) {
            if (!currentScan.has(relPath)) {
                deletedPaths.push({
                    relPath,
                    isDirectory: oldInfo.isDirectory,
                });
            }
        }

        deletedPaths.sort((a, b) => b.relPath.length - a.relPath.length);

        for (const { relPath, isDirectory } of deletedPaths) {
            state.delete(relPath);
            const formattedPath = formatLogPath(relPath);

            if (isDirectory) {
                writeLog(`remove folder ${formattedPath}`);
            } else {
                writeLog(`remove file ${formattedPath}`);
            }
        }
    } catch (error) {
        console.error(
            '[folderWatcher] Ошибка проверки изменений:',
            error.message,
        );
    }
}

init();

let debounceTimer = null;
try {
    const watcher = fs.watch(TARGET_DIR, { recursive: true }, () => {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(checkChanges, 100);
    });

    watcher.on('error', (error) => {
        console.error('[folderWatcher] Ошибка fs.watch:', error.message);
    });
} catch (error) {
    console.error(
        '[folderWatcher] Не удалось запустить fs.watch, работаем по таймеру:',
        error.message,
    );
}

setInterval(checkChanges, 1000);
