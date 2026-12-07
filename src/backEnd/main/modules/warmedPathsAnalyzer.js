// ./src/backEnd/main/modules/warmedPathsAnalyzer.js

/**
 * Разделяет список необходимых путей на уже находящиеся в RAM и требующие загрузки.
 *
 * @param {string[]} allNeededPaths Все пути текущего окна систем.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 * @param {Map<string, number>} warmedPaths Карта прогретых файлов и их размеров.
 * @returns {{ newPaths: string[], haveDicts: Set<string>, haveBytes: number, haveCount: number }}
 */
export function partitionCachedPaths(allNeededPaths, pathToDicts, warmedPaths) {
    const newPaths = [];
    const haveDicts = new Set();
    let haveBytes = 0;
    let haveCount = 0;

    for (let i = 0; i < allNeededPaths.length; i++) {
        const filePath = allNeededPaths[i];
        const cachedSize = warmedPaths.get(filePath);

        if (cachedSize !== undefined) {
            haveCount++;
            haveBytes += cachedSize;
            const dicts = pathToDicts.get(filePath);
            if (dicts) {
                for (const d of dicts) haveDicts.add(d);
            }
        } else {
            newPaths.push(filePath);
        }
    }

    return { newPaths, haveDicts, haveBytes, haveCount };
}

/**
 * Собирает названия словарей для путей, которые были успешно загружены в RAM.
 *
 * @param {string[]} loadedCandidates Список путей, отправленных на загрузку.
 * @param {Map<string, Set<string>>} pathToDicts Карта соответствия путей и словарей.
 * @param {Map<string, number>} warmedPaths Карта прогретых файлов.
 * @returns {Set<string>} Набор имён загруженных словарей.
 */
export function collectLoadedDicts(loadedCandidates, pathToDicts, warmedPaths) {
    const newDicts = new Set();

    for (let i = 0; i < loadedCandidates.length; i++) {
        const filePath = loadedCandidates[i];
        if (warmedPaths.has(filePath)) {
            const dicts = pathToDicts.get(filePath);
            if (dicts) {
                for (const d of dicts) newDicts.add(d);
            }
        }
    }

    return newDicts;
}
