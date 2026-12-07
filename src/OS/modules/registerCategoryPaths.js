// ./src/OS/modules/registerCategoryPaths.js
import { buildPathsList } from '@/backEnd/main/lineMaker.js';

/**
 * Регистрирует привязку путей категорий к их словарям (dict).
 *
 * @param {Array<object>} categories Список категорий.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 */
export function registerCategoryPaths(categories, pathToDicts) {
    for (const cat of categories) {
        const catPaths = buildPathsList([cat]);
        for (const p of catPaths) {
            if (!pathToDicts.has(p)) pathToDicts.set(p, new Set());
            pathToDicts.get(p).add(cat.dict);
        }
    }
}
