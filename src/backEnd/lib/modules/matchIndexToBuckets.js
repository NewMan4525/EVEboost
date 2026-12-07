// ./src/backEnd/lib/modules/matchIndexToBuckets.js

/**
 * Инициализирует карту корзин (Set путей) для всех целевых ключей.
 *
 * @param {Map<string, string[]>} tokenToKeys Карта токенов и ключей.
 * @param {object} [extraRegexRule] Дополнительное regex-правило.
 * @returns {Map<string, Set<string>>} Инициализированные корзины.
 */
export function initBuckets(tokenToKeys, extraRegexRule) {
    const buckets = new Map();

    for (const keys of tokenToKeys.values()) {
        for (const key of keys) {
            if (!buckets.has(key)) buckets.set(key, new Set());
        }
    }

    if (extraRegexRule && !buckets.has(extraRegexRule.key)) {
        buckets.set(extraRegexRule.key, new Set());
    }

    return buckets;
}

/**
 * Разделяет токены на точные пути и подстроки, формируя быстрый RegExp.
 *
 * @param {Map<string, string[]>} tokenToKeys Карта токенов и ключей.
 * @returns {{ exactPathTokens: Map<string, string[]>, substringTokens: Array<[string, string[]]>, fastMatchRx: RegExp | null }}
 */
export function compileTokenMatchers(tokenToKeys) {
    const exactPathTokens = new Map();
    const substringTokens = [];

    for (const [token, keys] of tokenToKeys) {
        if (!token || typeof token !== 'string') continue;

        if (token.includes('/')) {
            exactPathTokens.set(token, keys);
        } else {
            substringTokens.push([token, keys]);
        }
    }

    substringTokens.sort((a, b) => b[0].length - a[0].length);
    const escapedTokens = substringTokens.map(([t]) =>
        t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    );
    const fastMatchRx =
        escapedTokens.length > 0 ? new RegExp(escapedTokens.join('|')) : null;

    return { exactPathTokens, substringTokens, fastMatchRx };
}

/**
 * Распределяет записи индекса по соответствующим корзинам согласно правилам.
 *
 * @param {Array<object>} parsedIndex Разобранные записи индекса.
 * @param {object} cfg Конфигурация сборки библиотеки.
 * @param {Map<string, Set<string>>} buckets Корзины путей.
 * @param {object} matchers Скомпилированные матчеры токенов.
 */
export function collectMatchingFiles(parsedIndex, cfg, buckets, matchers) {
    const { exactPathTokens, substringTokens, fastMatchRx } = matchers;

    for (let i = 0; i < parsedIndex.length; i++) {
        const entry = parsedIndex[i];

        if (cfg.onlyGeoExts && !entry.isGeo) {
            if (!(cfg.extraRegexRule && entry.isHangarMedia)) continue;
        }

        const { rp, fullDisk } = entry;
        const exactKeys = exactPathTokens.get(rp);

        if (exactKeys) {
            for (let k = 0; k < exactKeys.length; k++) {
                buckets.get(exactKeys[k]).add(fullDisk);
            }
        }

        if (fastMatchRx && fastMatchRx.test(rp)) {
            for (let j = 0; j < substringTokens.length; j++) {
                const [token, targetKeys] = substringTokens[j];
                if (rp.includes(token)) {
                    for (let k = 0; k < targetKeys.length; k++) {
                        buckets.get(targetKeys[k]).add(fullDisk);
                    }
                    if (targetKeys.length === 1 && !cfg.extraRegexRule) break;
                }
            }
        }

        if (cfg.extraRegexRule?.rx.test(rp)) {
            buckets.get(cfg.extraRegexRule.key).add(fullDisk);
        }
    }
}
