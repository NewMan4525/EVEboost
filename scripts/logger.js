// ./scripts/logger.js
import fs from 'node:fs';
import {
    appendFile,
    mkdir,
    rename,
    rm,
    stat,
    writeFile,
} from 'node:fs/promises';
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

export const ROOT_DIR = findProjectRoot(import.meta.url);

const COLORS = {
    reset: '\x1b[0m',
    green: '\x1b[92m',
    red: '\x1b[91m',
    blue: '\x1b[94m',
    gray: '\x1b[90m',
};

function formatTime() {
    const now = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    const time = `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
    return `${date} ${time}`;
}

function colorizeText(text) {
    return text.replace(
        /(?<![a-zA-Zа-яА-ЯёЁ_])(-?\d+(?:\.\d+)?|ok|err)(?![a-zA-Zа-яА-ЯёЁ_])/g,
        (match) => {
            if (match === 'ok') return `${COLORS.green}ok${COLORS.reset}`;
            if (match === 'err') return `${COLORS.red}err${COLORS.reset}`;
            return `${COLORS.blue}${match}${COLORS.reset}`;
        },
    );
}

function stringifyArg(arg) {
    if (arg instanceof Error) return arg.stack || arg.message;
    if (typeof arg === 'object' && arg !== null) {
        try {
            return JSON.stringify(arg);
        } catch {
            return String(arg);
        }
    }
    return String(arg);
}

export function createLogger(options = {}) {
    const {
        enabled = true,
        fileName = 'app.log',
        dir = path.join(ROOT_DIR, 'logs'),
        maxSizeMb = 5,
        consoleOutput = true,
    } = options;

    const logPath = path.resolve(dir, fileName);
    const parsedPath = path.parse(logPath);
    const backupPath = path.join(
        parsedPath.dir,
        `${parsedPath.name}.old${parsedPath.ext}`,
    );
    const maxBytes = (Number(maxSizeMb) || 5) * 1024 * 1024;

    let writeQueue = Promise.resolve();
    let dirEnsured = false;

    function ensureDirSync() {
        if (!dirEnsured) {
            fs.mkdirSync(path.dirname(logPath), { recursive: true });
            dirEnsured = true;
        }
    }

    function writeSyncRaw(text) {
        if (!enabled) return;
        try {
            ensureDirSync();
            fs.appendFileSync(logPath, text, 'utf8');

            const { size } = fs.statSync(logPath);
            if (size > maxBytes) {
                fs.rmSync(backupPath, { force: true });
                fs.renameSync(logPath, backupPath);
                fs.writeFileSync(
                    logPath,
                    `[${formatTime()}] logger - rotated to ${path.basename(backupPath)} (${maxSizeMb}mb)\n`,
                    'utf8',
                );
            }
        } catch {}
    }

    function enqueueWrite(text) {
        if (!enabled) return;

        writeQueue = writeQueue
            .then(async () => {
                if (!dirEnsured) {
                    await mkdir(path.dirname(logPath), { recursive: true });
                    dirEnsured = true;
                }

                await appendFile(logPath, text, 'utf8');

                const { size } = await stat(logPath);
                if (size > maxBytes) {
                    await rm(backupPath, { force: true });
                    await rename(logPath, backupPath);
                    await writeFile(
                        logPath,
                        `[${formatTime()}] logger - rotated to ${path.basename(backupPath)} (${maxSizeMb}mb)\n`,
                        'utf8',
                    );
                }
            })
            .catch(() => {});
    }

    function parseArgs(args) {
        let noColor = false;
        const cleanArgs = [];

        for (const arg of args) {
            if (arg === '--s') {
                noColor = true;
            } else {
                cleanArgs.push(stringifyArg(arg));
            }
        }

        const rawMessage = cleanArgs.reduce((acc, curr, idx) => {
            if (idx === 0) return curr;
            if (acc.endsWith(' ') || curr.startsWith(' ')) {
                return acc + curr;
            }
            return `${acc} - ${curr}`;
        }, '');

        const timeStr = formatTime();
        const plainLine = `[${timeStr}] ${rawMessage}`;
        const consoleLine = noColor
            ? plainLine
            : `[${COLORS.blue}${timeStr}${COLORS.reset}] ${colorizeText(rawMessage)}`;

        return { plainLine, consoleLine };
    }

    function logger(...args) {
        const { plainLine, consoleLine } = parseArgs(args);
        if (consoleOutput) console.log(consoleLine);
        enqueueWrite(`${plainLine}\n`);
    }

    logger.sync = (...args) => {
        const { plainLine, consoleLine } = parseArgs(args);
        if (consoleOutput) console.log(consoleLine);
        writeSyncRaw(`${plainLine}\n`);
    };

    logger.line = (char = '=', sync = false) => {
        const rawLine = char.repeat(60);
        if (consoleOutput) {
            console.log(`${COLORS.gray}${rawLine}${COLORS.reset}`);
        }

        if (sync) {
            writeSyncRaw(`${rawLine}\n`);
        } else {
            enqueueWrite(`${rawLine}\n`);
        }
    };

    logger.guard = (workerName = 'app') => {
        let isCrashing = false;

        const onFatal = (source, err) => {
            if (isCrashing) return;
            isCrashing = true;

            logger.sync(`[${source}] `, err);
            logger.line('-', true);
            process.exit(1);
        };

        process.stdout?.on('error', (err) => {
            if (err.code !== 'EBADF' && err.code !== 'EPIPE') throw err;
        });
        process.stderr?.on('error', (err) => {
            if (err.code !== 'EBADF' && err.code !== 'EPIPE') throw err;
        });

        process.on('uncaughtException', (err, origin) => {
            onFatal(`${workerName} - ${origin || 'uncaughtException'}`, err);
        });

        process.on('unhandledRejection', (reason) => {
            onFatal(`${workerName} - unhandledRejection`, reason);
        });
    };

    logger.logPath = logPath;
    return logger;
}

export const logger = createLogger({ fileName: 'app.log' });

export const crashLogger = createLogger({
    fileName: 'crash.log',
    maxSizeMb: 10,
});
