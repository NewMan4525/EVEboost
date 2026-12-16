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
const sdePromptRow = document.getElementById('sde-prompt-row');
const sdeConsentInput = document.getElementById('input-sde-consent');
const sdePromptLabel = document.getElementById('sde-prompt-label');

/** @type {Record<string, any> | null} */
let currentSettings = null;
/** @type {{ mode: 'download' | 'retry', message: string } | null} */
let activeSdePrompt = null;

function updateAdminBadge(isAdmin) {
  if (!adminBadge) return;
  adminBadge.textContent = `admin: ${isAdmin}`;
  adminBadge.classList.toggle('status-badge--admin', isAdmin);
  adminBadge.classList.toggle('status-badge--limited', !isAdmin);
}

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
