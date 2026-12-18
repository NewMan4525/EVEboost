// ./src/frontEnd/renderer.js
import './index.css';
import { getUiElements } from '@/frontEnd/modules/domElements.js';
import {
  applySdePromptState,
  collectUpdatedSettings,
  getActiveSdePrompt,
  getCurrentSettings,
  populateSettingsForm,
  setStatusMessage,
  updateAdminBadge,
} from '@/frontEnd/modules/settingsFormView.js';
import {
  getDiscoveredCharacters,
  hideSsoSection,
  runCharacterSearch,
  setSsoAuthLoading,
} from '@/frontEnd/modules/ssoDiscoveryView.js';
import { PROMPT_DECISIONS } from '@/common/constants/windowConstants.js';
import { UI_TEXT } from '@/common/constants/uiConstants.js';

const ui = getUiElements();

/**
 * Загружает начальное состояние окна, настройки и проверяет персонажей.
 */
async function initWindowState() {
  try {
    const [adminRes, settingsRes, sdeRes] = await Promise.all([
      window.electronAPI?.getAdminStatus(),
      window.electronAPI?.getSettings(),
      window.electronAPI?.getSdePrompt(),
    ]);

    updateAdminBadge(ui, Boolean(adminRes?.ok && adminRes.data?.isAdmin));

    if (settingsRes?.ok && settingsRes.data) {
      populateSettingsForm(ui, settingsRes.data);
      await runCharacterSearch(
        ui,
        settingsRes.data.system.eveSettingsPath ?? '',
      );
    } else {
      await runCharacterSearch(ui, '');
    }

    if (sdeRes?.ok) {
      applySdePromptState(ui, sdeRes.data ?? null);
    }
  } catch {
    updateAdminBadge(ui, false);
  }
}

/**
 * Регистрирует подписки на события главного процесса.
 */
function bindIpcListeners() {
  window.electronAPI?.onSdeStatusUpdate((payload) => {
    if (payload?.text) {
      setStatusMessage(ui, payload.text);
    }
    if (payload?.prompt !== undefined) {
      applySdePromptState(ui, payload.prompt);
    }
  });

  window.electronAPI?.onSsoStatusUpdate((payload) => {
    if (ui.ssoMessage && payload?.text) {
      ui.ssoMessage.textContent = payload.text;
    }
  });
}

/**
 * Регистрирует обработчики событий DOM.
 */
function bindDomEvents() {
  ui.quitBtn?.addEventListener('click', () => window.electronAPI?.quitApp());

  ui.browseEveBtn?.addEventListener('click', async () => {
    const response = await window.electronAPI?.selectEvePath();
    if (response?.ok && response.data && ui.evePathInput) {
      ui.evePathInput.value = response.data;
    }
  });

  ui.browseEveSettingsBtn?.addEventListener('click', async () => {
    const response = await window.electronAPI?.selectEveSettingsPath();
    if (response?.ok && response.data && ui.eveSettingsPathInput) {
      ui.eveSettingsPathInput.value = response.data;
    }
  });

  ui.autoSearchCharsInput?.addEventListener('change', async () => {
    if (!ui.autoSearchCharsInput?.checked) {
      hideSsoSection(ui);
      return;
    }
    await runCharacterSearch(ui, ui.eveSettingsPathInput?.value.trim() ?? '');
  });

  ui.ssoScanBtn?.addEventListener('click', async () => {
    await runCharacterSearch(ui, ui.eveSettingsPathInput?.value.trim() ?? '');
  });

  ui.ssoAuthorizeBtn?.addEventListener('click', async () => {
    setSsoAuthLoading(ui, true);
    try {
      await window.electronAPI?.startSsoAuth(getDiscoveredCharacters());
    } finally {
      setSsoAuthLoading(ui, false);
    }
  });

  ui.settingsForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const updated = collectUpdatedSettings(ui, getCurrentSettings());
    if (!updated) {
      return;
    }

    const result = await window.electronAPI?.saveSettings(updated);
    setStatusMessage(
      ui,
      result?.ok
        ? UI_TEXT.SETTINGS_SAVED
        : `${UI_TEXT.ERROR_PREFIX}${result?.error ?? UI_TEXT.SETTINGS_SAVE_FAILED}`,
    );

    const activePrompt = getActiveSdePrompt();
    if (result?.ok && activePrompt) {
      const decision = ui.sdeConsentInput?.checked
        ? PROMPT_DECISIONS.ACCEPT
        : PROMPT_DECISIONS.DENY;
      applySdePromptState(ui, null);
      await window.electronAPI?.submitSdeDecision(decision);
    }
  });
}

bindIpcListeners();
bindDomEvents();

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initWindowState);
} else {
  initWindowState();
}
