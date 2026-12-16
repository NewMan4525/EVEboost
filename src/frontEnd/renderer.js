// ./src/frontEnd/renderer.js
import './index.css';

const quitBtn = document.getElementById('btn-quit');
const settingsForm = document.getElementById('settings-form');
const adminBadge = document.getElementById('admin-badge');
const evePathInput = document.getElementById('input-eve-path');
const eveSettingsPathInput = document.getElementById('input-eve-settings-path');
const autoUpdateInput = document.getElementById('input-auto-update');
const autoLaunchInput = document.getElementById('input-auto-launch');
const autoSearchCharsInput = document.getElementById('input-auto-search-chars');
const tryZipInput = document.getElementById('input-try-zip');
const browseEveBtn = document.getElementById('btn-browse-eve');
const browseEveSettingsBtn = document.getElementById('btn-browse-eve-settings');
const settingsStatus = document.getElementById('settings-status');
const sdePromptRow = document.getElementById('sde-prompt-row');
const sdeConsentInput = document.getElementById('input-sde-consent');
const sdePromptLabel = document.getElementById('sde-prompt-label');
const ssoSection = document.getElementById('sso-section');
const ssoMessage = document.getElementById('sso-message');
const ssoFoundControls = document.getElementById('sso-found-controls');
const ssoNotFoundControls = document.getElementById('sso-not-found-controls');
const ssoAuthorizeBtn = document.getElementById('btn-sso-authorize');
const ssoScanBtn = document.getElementById('btn-sso-scan');

/** @type {Record<string, any> | null} */
let currentSettings = null;
/** @type {{ mode: 'download' | 'retry', message: string } | null} */
let activeSdePrompt = null;
/** @type {Array<{ charName: string, charId: number }>} */
let discoveredCharacters = [];

function updateAdminBadge(isAdmin) {
  if (!adminBadge) return;
  adminBadge.textContent = `admin: ${isAdmin}`;
  adminBadge.classList.toggle('status-badge--admin', isAdmin);
  adminBadge.classList.toggle('status-badge--limited', !isAdmin);
}

function populateSettingsForm(settings) {
  currentSettings = settings;
  if (evePathInput) evePathInput.value = settings.system.eveFolderPath ?? '';
  if (eveSettingsPathInput)
    eveSettingsPathInput.value = settings.system.eveSettingsPath ?? '';
  if (autoUpdateInput)
    autoUpdateInput.checked = Boolean(settings.system.autoUpdate);
  if (autoLaunchInput)
    autoLaunchInput.checked = Boolean(settings.system.autoLaunchEve);
  if (autoSearchCharsInput)
    autoSearchCharsInput.checked = Boolean(
      settings.system.autoSearchChars ?? true,
    );
  if (tryZipInput)
    tryZipInput.value = String(settings.system.countTryLoadZip ?? 3);
}

function applySdePromptState(prompt) {
  activeSdePrompt = prompt;
  if (!sdePromptRow || !sdePromptLabel || !sdeConsentInput) return;
  if (!prompt) {
    sdePromptRow.hidden = true;
    return;
  }
  sdePromptLabel.textContent = prompt.message;
  sdeConsentInput.checked = true;
  sdePromptRow.hidden = false;
}

function applySsoDiscoveryResult(data) {
  if (!ssoSection || !ssoMessage || !ssoFoundControls || !ssoNotFoundControls)
    return;

  if (data.status === 'new_found') {
    discoveredCharacters = data.unauthorized;
    const names = discoveredCharacters.map((c) => c.charName).join(', ');
    ssoMessage.textContent = `Найдены неавторизованные персонажи - ${names}.`;
    ssoFoundControls.hidden = false;
    ssoNotFoundControls.hidden = true;
    ssoSection.hidden = false;
    return;
  }

  if (data.status === 'not_found') {
    discoveredCharacters = [];
    const checkedInfo = data.searchPath
      ? ` (проверен путь: ${data.searchPath})`
      : '';
    ssoMessage.textContent = `Персонажей не найдено${checkedInfo}, укажите адрес с папкой настроек`;
    ssoFoundControls.hidden = true;
    ssoNotFoundControls.hidden = false;
    ssoSection.hidden = false;
    return;
  }

  discoveredCharacters = [];
  ssoFoundControls.hidden = true;
  ssoNotFoundControls.hidden = true;
  ssoSection.hidden = true;
}

async function runCharacterSearch(customPath = '') {
  if (!autoSearchCharsInput?.checked) {
    if (ssoSection) ssoSection.hidden = true;
    return;
  }

  if (ssoSection) ssoSection.hidden = false;
  if (ssoMessage) ssoMessage.textContent = 'Поиск персонажей EVE Online...';
  if (ssoFoundControls) ssoFoundControls.hidden = true;
  if (ssoNotFoundControls) ssoNotFoundControls.hidden = true;

  try {
    if (typeof window.electronAPI?.scanEveCharacters !== 'function') {
      throw new Error('IPC метод scanEveCharacters недоступен в preload');
    }

    const res = await window.electronAPI.scanEveCharacters(customPath);
    if (res?.ok && res.data) {
      applySsoDiscoveryResult(res.data);
    } else {
      if (ssoMessage) {
        ssoMessage.textContent = `Ошибка поиска: ${res?.error ?? 'неизвестный сбой'}`;
      }
      if (ssoFoundControls) ssoFoundControls.hidden = true;
      if (ssoNotFoundControls) ssoNotFoundControls.hidden = false;
      if (ssoSection) ssoSection.hidden = false;
    }
  } catch (error) {
    console.error('[UI] Ошибка поиска персонажей:', error);
    if (ssoMessage) {
      ssoMessage.textContent = `Ошибка: ${error instanceof Error ? error.message : 'сбой поиска'}`;
    }
  }
}

async function initWindowState() {
  try {
    const [adminRes, settingsRes, sdeRes] = await Promise.all([
      window.electronAPI?.getAdminStatus(),
      window.electronAPI?.getSettings(),
      window.electronAPI?.getSdePrompt(),
    ]);
    updateAdminBadge(Boolean(adminRes?.ok && adminRes.data?.isAdmin));
    if (settingsRes?.ok && settingsRes.data) {
      populateSettingsForm(settingsRes.data);
      await runCharacterSearch(settingsRes.data.system.eveSettingsPath ?? '');
    } else {
      await runCharacterSearch('');
    }
    if (sdeRes?.ok) {
      applySdePromptState(sdeRes.data ?? null);
    }
  } catch {
    updateAdminBadge(false);
  }
}

window.electronAPI?.onSdeStatusUpdate((payload) => {
  if (settingsStatus && payload?.text) {
    settingsStatus.textContent = payload.text;
  }
  if (payload?.prompt !== undefined) {
    applySdePromptState(payload.prompt);
  }
});

window.electronAPI?.onSsoStatusUpdate((payload) => {
  if (ssoMessage && payload?.text) {
    ssoMessage.textContent = payload.text;
  }
});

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

browseEveSettingsBtn?.addEventListener('click', async () => {
  const response = await window.electronAPI?.selectEveSettingsPath();
  if (response?.ok && response.data && eveSettingsPathInput) {
    eveSettingsPathInput.value = response.data;
  }
});

autoSearchCharsInput?.addEventListener('change', async () => {
  if (!autoSearchCharsInput.checked) {
    if (ssoSection) ssoSection.hidden = true;
    return;
  }
  await runCharacterSearch(eveSettingsPathInput?.value.trim() ?? '');
});

ssoScanBtn?.addEventListener('click', async () => {
  await runCharacterSearch(eveSettingsPathInput?.value.trim() ?? '');
});

ssoAuthorizeBtn?.addEventListener('click', async () => {
  if (ssoAuthorizeBtn) ssoAuthorizeBtn.disabled = true;
  if (ssoMessage) {
    ssoMessage.textContent =
      'Открываем браузер для авторизации через EVE SSO...';
  }
  try {
    await window.electronAPI?.startSsoAuth(discoveredCharacters);
  } finally {
    if (ssoAuthorizeBtn) ssoAuthorizeBtn.disabled = false;
  }
});

settingsForm?.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!currentSettings) return;

  const updated = structuredClone(currentSettings);
  updated.system.eveFolderPath = evePathInput?.value.trim() ?? '';
  updated.system.eveSettingsPath = eveSettingsPathInput?.value.trim() ?? '';
  updated.system.autoUpdate = Boolean(autoUpdateInput?.checked);
  updated.system.autoLaunchEve = Boolean(autoLaunchInput?.checked);
  updated.system.autoSearchChars = Boolean(autoSearchCharsInput?.checked);
  const rawTryZip = Number(tryZipInput?.value);
  updated.system.countTryLoadZip =
    Number.isInteger(rawTryZip) && rawTryZip >= 0 ? rawTryZip : 3;

  const result = await window.electronAPI?.saveSettings(updated);
  if (settingsStatus) {
    settingsStatus.textContent = result?.ok
      ? 'Настройки сохранены'
      : `Ошибка: ${result?.error ?? 'не удалось сохранить'}`;
  }

  if (result?.ok && activeSdePrompt) {
    const decision = sdeConsentInput?.checked ? 'accept' : 'deny';
    applySdePromptState(null);
    await window.electronAPI?.submitSdeDecision(decision);
  }
});
