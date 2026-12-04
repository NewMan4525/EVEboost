/**
 * This file will automatically be loaded by webpack and run in the "renderer" context.
 * To learn more about the differences between the "main" and the "renderer" context in
 * Electron, visit:
 *
 * https://electronjs.org/docs/latest/tutorial/process-model
 *
 * By default, Node.js integration in this file is disabled. When enabling Node.js integration
 * in a renderer process, please be aware of potential security implications. You can read
 * more about security risks here:
 *
 * https://electronjs.org/docs/tutorial/security
 */

import './index.css';
// Нажатие на кнопку "Завершить программу" внутри окна
document.getElementById('quit-btn')?.addEventListener('click', () => {
    window.electronAPI.quitApp();
});

// Если пользователь нажал ПКМ в трее -> "Открыть меню настроек"
window.electronAPI.onOpenSettings(() => {
    console.log('Переключаем интерфейс на вкладку настроек!');
    // Здесь можно показать скрытый блок <div id="settings"> или переключить таб
});

console.log(
    '👋 This message is being logged by the renderer process, included via webpack',
);

let currentSettings = null;

// Загружаем настройки при открытии окна
window.addEventListener('DOMContentLoaded', async () => {
    currentSettings = await window.electronAPI.getSettings();

    // Пример: подставляем сохраненный путь и галочки в форму
    const folderInput = document.getElementById('folder-path');
    if (folderInput)
        folderInput.value = currentSettings.system.eveFolderPath || '';

    const autoLaunchCheckbox = document.getElementById('auto-launch-eve');
    if (autoLaunchCheckbox) {
        autoLaunchCheckbox.checked = currentSettings.system.autoLaunchEve;
        autoLaunchCheckbox.addEventListener('change', async (e) => {
            currentSettings.system.autoLaunchEve = e.target.checked;
            await window.electronAPI.saveSettings(currentSettings);
        });
    }

    // Кнопка выбора папки ("path to folder")
    document
        .getElementById('select-folder-btn')
        ?.addEventListener('click', async () => {
            const folder = await window.electronAPI.selectFolder();
            if (folder) {
                if (folderInput) folderInput.value = folder;
                currentSettings.system.eveFolderPath = folder;
                await window.electronAPI.saveSettings(currentSettings);
            }
        });

    // Кнопка restart
    document.getElementById('restart-btn')?.addEventListener('click', () => {
        window.electronAPI.restartApp();
    });
});

