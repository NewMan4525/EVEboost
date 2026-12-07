// ./src/backEnd/main/lineMaker.js
import { getDicts, reloadDicts } from './modules/dictCache.js';

/**
 * Добавляет все элементы массива строк в целевой Set.
 *
 * @param {Set<string>} targetSet Результирующий набор уникальных путей.
 * @param {string[] | undefined} list Массив путей из словаря.
 */
function appendListToSet(targetSet, list) {
    if (!Array.isArray(list)) return;
    for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (item) targetSet.add(item);
    }
}

/**
 * Собирает плоский список уникальных путей к файлам ресурсов по заданным категориям.
 *
 * @param {Array<{ dict: string, codes?: string[] }>} categories Список категорий и кодов сущностей.
 * @returns {string[]} Массив уникальных путей к файлам на диске.
 */
export function buildPathsList(categories) {
    if (!Array.isArray(categories) || categories.length === 0) {
        return [];
    }

    const dicts = getDicts();
    const uniquePaths = new Set();

    for (let i = 0; i < categories.length; i++) {
        const category = categories[i];
        if (!category || typeof category.dict !== 'string') continue;

        const target = dicts[category.dict];
        if (!target) continue;

        if (target instanceof Set) {
            for (const filePath of target) {
                if (filePath) uniquePaths.add(filePath);
            }
            continue;
        }

        if (!Array.isArray(category.codes)) {
            for (const list of target.values()) {
                appendListToSet(uniquePaths, list);
            }
            continue;
        }

        for (let j = 0; j < category.codes.length; j++) {
            appendListToSet(uniquePaths, target.get(category.codes[j]));
        }
    }

    return [...uniquePaths];
}

export { reloadDicts };
