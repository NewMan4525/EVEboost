// ./src/common/firstRunCheck.js
import fs from 'node:fs';
import path from 'node:path';
import { app } from 'electron';
import { FIRST_RUN_FILE_NAME } from '@/common/constants/appConst.js';

/**
 * Проверяет, является ли текущий запуск приложения первым.
 * При первом запуске создает маркерный файл в директории userData.
 *
 * @returns {boolean} true при первом запуске, false при повторном или ошибке.
 */
export function firstRunCheck() {
    try {
        const userDataPath = app.getPath('userData');
        const flagFilePath = path.join(userDataPath, FIRST_RUN_FILE_NAME);

        if (fs.existsSync(flagFilePath)) {
            console.info('[firstRunCheck] Повторный запуск программы');
            return false;
        }

        fs.mkdirSync(userDataPath, { recursive: true });

        const initData = {
            firstRunDate: new Date().toISOString(),
        };

        fs.writeFileSync(
            flagFilePath,
            JSON.stringify(initData, null, 2),
            'utf-8',
        );

        console.info(
            '[firstRunCheck] Первый запуск программы. Создан файл:',
            flagFilePath,
        );
        return true;
    } catch (error) {
        console.error(
            '[firstRunCheck] Ошибка проверки первого запуска:',
            error.message,
        );
        return false;
    }
}
