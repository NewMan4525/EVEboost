// ./src/prepare.js
import { initWorkspaceState } from '@/backEnd/modules/workspaceState.js';
import { initUserSettings } from '@/backEnd/modules/userSettings.js';
import { setOnSettingsApplied } from '@/electron/ipc.js';

/**
 * Применяет конфигурацию настроек ко всем модулям программы.
 *
 * @param {Record<string, any>} settings - Валидный объект настроек.
 */
async function applyUserSettings(settings) {
    // Здесь передаём settings в модули (preload, location, cpu, logging и т.д.)
    console.info(
        '[prepare] Применены настройки пользователя:',
        settings.system,
    );
}

/**
 * Запускает сценарий подготовки и фоновой работы приложения
 * после инициализации базовых модулей Electron в main.js.
 *
 * @returns {Promise<boolean>} true при успешном выполнении сценария, false при ошибке.
 */
export async function runPrepareScenario() {
    try {
        // 1. Определение рабочей папки (%AppData%\eveboost) и инициализация appState.json
        const workspaceResult = await initWorkspaceState();
        if (!workspaceResult.ok) {
            console.error(
                '[prepare] Сбой инициализации рабочей директории:',
                workspaceResult.error,
            );
            return false;
        }

        // 2. Проверка 1-го запуска и загрузка/создание settings.json
        const settingsResult = await initUserSettings();
        if (!settingsResult.ok) {
            console.error(
                '[prepare] Сбой инициализации настроек пользователя:',
                settingsResult.error,
            );
            return false;
        }

        // 3. Применение настроек и подписка на их обновление из окна настроек
        await applyUserSettings(settingsResult.data);
        setOnSettingsApplied(applyUserSettings);

        return true;
    } catch (error) {
        console.error(
            '[prepare] Ошибка при выполнении сценария запуска:',
            error,
        );
        return false;
    }
}

