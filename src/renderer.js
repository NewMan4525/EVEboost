// ./src/renderer.js
import './index.css';

let currentSettings = null;
let isClosing = false;

/**
 * Инициализирует элементы формы настроек и привязывает обработчики.
 * Изменения сохраняются только в памяти до закрытия окна.
 * @param {object} settings
 */
function initSettingsForm(settings) {
    const folderInput = document.getElementById('folder-path');
    if (folderInput) {
        folderInput.value = settings.system?.eveFolderPath || '';
    }

    const autoLaunchCheckbox = document.getElementById('auto-launch-eve');
    if (autoLaunchCheckbox) {
        autoLaunchCheckbox.checked = Boolean(settings.system?.autoLaunchEve);
        autoLaunchCheckbox.addEventListener('change', (e) => {
            currentSettings.system = currentSettings.system || {};
            currentSettings.system.autoLaunchEve = e.target.checked;
        });
    }

    document
        .getElementById('select-folder-btn')
        ?.addEventListener('click', async () => {
            const folder = await window.electronAPI.selectFolder();
            if (!folder) return;

            if (folderInput) folderInput.value = folder;
            currentSettings.system = currentSettings.system || {};
            currentSettings.system.eveFolderPath = folder;
        });
}

/**
 * Сохраняет актуальное состояние настроек в JSON и подтверждает закрытие окна.
 */
async function saveAndCloseWindow() {
    if (isClosing) return;
    isClosing = true;

    try {
        if (currentSettings) {
            const isSaved =
                await window.electronAPI.saveSettings(currentSettings);
            if (!isSaved) {
                console.error(
                    '[renderer] Не удалось сохранить настройки при закрытии',
                );
            }
        }
    } catch (error) {
        console.error('[renderer] Ошибка при сохранении настроек:', error);
    } finally {
        window.electronAPI.confirmWindowClose();
    }
}

window.electronAPI.onWindowClosing(() => {
    saveAndCloseWindow();
});

document.getElementById('close-settings-btn')?.addEventListener('click', () => {
    saveAndCloseWindow();
});

document.getElementById('quit-btn')?.addEventListener('click', () => {
    window.electronAPI.quitApp();
});

document.getElementById('restart-btn')?.addEventListener('click', () => {
    window.electronAPI.restartApp();
});

window.electronAPI.onOpenSettings(() => {
    console.info('[renderer] Переключаем интерфейс на вкладку настроек');
});

window.addEventListener('DOMContentLoaded', async () => {
    try {
        const loadedSettings = await window.electronAPI.getSettings();
        if (!loadedSettings) {
            console.error('[renderer] Получены пустые настройки');
            currentSettings = { system: {} };
            return;
        }

        currentSettings = loadedSettings;
        initSettingsForm(currentSettings);
    } catch (error) {
        console.error('[renderer] Ошибка инициализации окна:', error);
    }
});

