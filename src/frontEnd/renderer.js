// ./src/frontEnd/renderer.js
import './index.css';

const quitBtn = document.getElementById('btn-quit');
const settingsForm = document.getElementById('settings-form');
const adminBadge = document.getElementById('admin-badge');
const evePathInput = document.getElementById('input-eve-path');
const autoUpdateInput = document.getElementById('input-auto-update');
const autoLaunchInput = document.getElementById('input-auto-launch');
const tryZipInput = document.getElementById('input-try-zip');
const browseEveBtn = document.getElementById('btn-browse-eve');
const settingsStatus = document.getElementById('settings-status');

/** @type {Record<string, any> | null} */
let currentSettings = null;

/**
 * Обновляет текст и визуальное состояние бейджа прав администратора.
 *
 * @param {boolean} isAdmin - Статус наличия прав администратора.
 */
function updateAdminBadge(isAdmin) {
    if (!adminBadge) return;
    adminBadge.textContent = `admin: ${isAdmin}`;
    adminBadge.classList.toggle('status-badge--admin', isAdmin);
    adminBadge.classList.toggle('status-badge--limited', !isAdmin);
}

/**
 * Заполняет поля формы настроек значениями из объекта конфигурации.
 *
 * @param {Record<string, any>} settings - Объект настроек.
 */
function populateSettingsForm(settings) {
    currentSettings = settings;
    if (evePathInput) evePathInput.value = settings.system.eveFolderPath ?? '';
    if (autoUpdateInput)
        autoUpdateInput.checked = Boolean(settings.system.autoUpdate);
    if (autoLaunchInput)
        autoLaunchInput.checked = Boolean(settings.system.autoLaunchEve);
    if (tryZipInput)
        tryZipInput.value = String(settings.system.countTryLoadZip ?? 3);
}

/**
 * Инициализирует статус администратора и загружает текущие настройки при открытии окна.
 */
async function initWindowState() {
    try {
        const [adminRes, settingsRes] = await Promise.all([
            window.electronAPI?.getAdminStatus(),
            window.electronAPI?.getSettings(),
        ]);
        updateAdminBadge(Boolean(adminRes?.ok && adminRes.data?.isAdmin));
        if (settingsRes?.ok && settingsRes.data) {
            populateSettingsForm(settingsRes.data);
        }
    } catch {
        updateAdminBadge(false);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initWindowState);
} else {
    initWindowState();
}

quitBtn?.addEventListener('click', () => window.electronAPI?.quitApp());

browseEveBtn?.addEventListener('click', async () => {
    const response = await window.electronAPI?.selectEvePath();
    if (response?.ok && response.data && evePathInput) {
        evePathInput.value = response.data;
    }
});

settingsForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!currentSettings) return;

    const updated = structuredClone(currentSettings);
    updated.system.eveFolderPath = evePathInput?.value.trim() ?? '';
    updated.system.autoUpdate = Boolean(autoUpdateInput?.checked);
    updated.system.autoLaunchEve = Boolean(autoLaunchInput?.checked);
    updated.system.countTryLoadZip = Math.max(
        1,
        Number(tryZipInput?.value) || 3,
    );

    const result = await window.electronAPI?.saveSettings(updated);
    if (settingsStatus) {
        settingsStatus.textContent = result?.ok
            ? 'Настройки сохранены'
            : `Ошибка: ${result?.error ?? 'не удалось сохранить'}`;
    }
});

