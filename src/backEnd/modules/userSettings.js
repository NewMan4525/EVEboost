// ./src/backEnd/modules/userSettings.js
import { fileChecker } from '@/OS/fileChecker.js';
import {
    buildInitialDefaultSettings,
    readAndValidateSettings,
    saveUserSettings,
} from '@/backEnd/modules/settingsStorage.js';
import { resolveWorkspaceFilePaths } from '@/backEnd/modules/workspaceFiles.js';
import { getWorkDirPath } from '@/common/modules/appState.js';
import { showSystemNotification } from '@/electron/notification.js';
import { openSettingsAndWait } from '@/electron/window.js';
import { isNonEmptyString } from '@/common/helpers.js';

export { saveUserSettings };

/**
 * Загружает актуальные настройки с диска (для открытия формы из трея).
 *
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Объект настроек.
 */
export async function loadCurrentSettings() {
    const workDir = getWorkDirPath();
    if (!isNonEmptyString(workDir)) {
        return { ok: true, data: await buildInitialDefaultSettings() };
    }

    const { settingsPath } = resolveWorkspaceFilePaths(workDir);
    if (!(await fileChecker(settingsPath))) {
        return { ok: true, data: await buildInitialDefaultSettings() };
    }

    const checkResult = await readAndValidateSettings(settingsPath);
    return checkResult.ok
        ? { ok: true, data: checkResult.data }
        : { ok: true, data: await buildInitialDefaultSettings() };
}

/**
 * Выполняет проверку 1-го запуска и загрузку конфигурации при старте приложения.
 *
 * @returns {Promise<{ ok: true, data: Record<string, any> } | { ok: false, error: string }>} Актуальные настройки для применения.
 */
export async function initUserSettings() {
    try {
        const workDir = getWorkDirPath();
        if (!isNonEmptyString(workDir)) {
            return {
                ok: false,
                error: 'Рабочая директория не инициализирована',
            };
        }

        const { settingsPath } = resolveWorkspaceFilePaths(workDir);
        if (await fileChecker(settingsPath)) {
            const checkResult = await readAndValidateSettings(settingsPath);
            if (checkResult.ok) {
                return { ok: true, data: checkResult.data };
            }

            showSystemNotification(
                'Ошибка конфигурации eveboost',
                'Файл settings.json повреждён или неполный. Настройки сброшены по умолчанию.',
            );
            return await saveUserSettings(await buildInitialDefaultSettings());
        }

        const createdResult = await saveUserSettings(
            await buildInitialDefaultSettings(),
        );
        if (!createdResult.ok) {
            return createdResult;
        }

        const savedFromUi = await openSettingsAndWait();
        return savedFromUi
            ? await saveUserSettings(savedFromUi)
            : await readAndValidateSettings(settingsPath);
    } catch (error) {
        console.error('[userSettings] Ошибка инициализации настроек:', error);
        return {
            ok: false,
            error:
                error instanceof Error
                    ? error.message
                    : 'Неизвестная ошибка настроек',
        };
    }
}
