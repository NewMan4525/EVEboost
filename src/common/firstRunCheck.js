import { app } from 'electron';
import fs from 'fs';
import path from 'path';

export const firstRunCheck = () => {
    // Получаем системный путь: C:\Users\<Имя>\AppData\Roaming\<ИмяПроекта>
    const userDataPath = app.getPath('userData');
    const flagFilePath = path.join(userDataPath, 'first_run.json');

    // Если файла нет — это первый запуск
    if (!fs.existsSync(flagFilePath)) {
        // На всякий случай убеждаемся, что сама папка userData существует
        if (!fs.existsSync(userDataPath)) {
            fs.mkdirSync(userDataPath, { recursive: true });
        }

        // Записываем файл с датой первого запуска (или начальными данными)
        const initData = {
            firstRunDate: new Date().toISOString(),
        };
        fs.writeFileSync(
            flagFilePath,
            JSON.stringify(initData, null, 2),
            'utf-8',
        );

        console.log('Первый запуск программы! Создан файл:', flagFilePath);
        return true;
    }

    console.log('Повторный запуск программы.');
    return false;
};
