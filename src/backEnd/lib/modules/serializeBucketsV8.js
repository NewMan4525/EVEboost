// ./src/backEnd/lib/modules/serializeBucketsV8.js
import v8 from 'node:v8';

/**
 * Сериализует собранные корзины в бинарный формат V8.
 *
 * @param {Map<string, Set<string>>} buckets Корзины путей.
 * @param {string} format Формат сериализации ('flatList' или карта).
 * @returns {Buffer} Сериализованный буфер V8.
 */
export function serializeBucketsV8(buckets, format) {
    if (format === 'flatList') {
        const flatSet = new Set();
        for (const fileSet of buckets.values()) {
            for (const f of fileSet) flatSet.add(f);
        }
        return v8.serialize(flatSet);
    }

    const cleanMap = new Map();
    for (const [key, fileSet] of buckets) {
        if (fileSet.size > 0) cleanMap.set(key, [...fileSet]);
    }
    return v8.serialize(cleanMap);
}
