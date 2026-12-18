// ./src/electron/modules/windowPrompts.js
import { PROMPT_DECISIONS } from '@/common/constants/windowConstants.js';

/** @type {((settings: Record<string, unknown> | null) => void) | null} */
let pendingSettingsResolver = null;

/** @type {{ mode: 'download' | 'retry', message: string } | null} */
let activeSdePrompt = null;

/** @type {((decision: 'accept' | 'deny') => void) | null} */
let pendingSdeResolver = null;

/** @type {{ characters: Array<{ charName: string, charId: number }> } | null} */
let activeSsoPrompt = null;

/** @type {((decision: 'accept' | 'deny') => void) | null} */
let pendingSsoResolver = null;

/**
 * Регистрирует ожидание настройки при первом запуске.
 *
 * @returns {Promise<Record<string, unknown> | null>} Промис с сохранёнными настройками или null.
 */
export function registerSettingsPrompt() {
  return new Promise((resolve) => {
    pendingSettingsResolver = resolve;
  });
}

/**
 * Завершает ожидание настройки при первом запуске.
 *
 * @param {Record<string, unknown> | null} savedSettings - Сохранённые настройки или null.
 * @returns {boolean} True, если ожидание было активно.
 */
export function resolveSettingsState(savedSettings) {
  if (!pendingSettingsResolver) {
    return false;
  }
  const resolve = pendingSettingsResolver;
  pendingSettingsResolver = null;
  resolve(savedSettings);
  return true;
}

/**
 * Регистрирует модальный запрос подтверждения/повтора SDE.
 *
 * @param {{ mode: 'download' | 'retry', message: string }} prompt - Параметры запроса.
 * @returns {Promise<'accept' | 'deny'>} Выбор пользователя.
 */
export function registerSdePrompt(prompt) {
  return new Promise((resolve) => {
    activeSdePrompt = prompt;
    pendingSdeResolver = resolve;
  });
}

/**
 * Завершает ожидание выбора пользователя по SDE.
 *
 * @param {'accept' | 'deny'} decision - Выбор пользователя.
 */
export function resolvePendingSde(decision) {
  activeSdePrompt = null;
  if (pendingSdeResolver) {
    const resolve = pendingSdeResolver;
    pendingSdeResolver = null;
    resolve(decision);
  }
}

/**
 * Регистрирует модальный запрос подтверждения авторизации EVE SSO.
 *
 * @param {{ characters: Array<{ charName: string, charId: number }> }} prompt - Найденные персонажи.
 * @returns {Promise<'accept' | 'deny'>} Выбор пользователя.
 */
export function registerSsoPrompt(prompt) {
  return new Promise((resolve) => {
    activeSsoPrompt = prompt;
    pendingSsoResolver = resolve;
  });
}

/**
 * Завершает ожидание выбора пользователя по авторизации EVE SSO.
 *
 * @param {'accept' | 'deny'} decision - Выбор пользователя.
 */
export function resolvePendingSso(decision) {
  activeSsoPrompt = null;
  if (pendingSsoResolver) {
    const resolve = pendingSsoResolver;
    pendingSsoResolver = null;
    resolve(decision);
  }
}

/**
 * Возвращает текущий активный запрос SDE для формы.
 *
 * @returns {{ mode: 'download' | 'retry', message: string } | null} Данные запроса или null.
 */
export function getActiveSdePrompt() {
  return activeSdePrompt;
}

/**
 * Возвращает текущий активный запрос EVE SSO для формы.
 *
 * @returns {{ characters: Array<{ charName: string, charId: number }> } | null} Данные запроса или null.
 */
export function getActiveSsoPrompt() {
  return activeSsoPrompt;
}

/**
 * Сбрасывает все активные модальные ожидания при закрытии окна.
 */
export function clearAllPendingPrompts() {
  resolveSettingsState(null);
  resolvePendingSde(PROMPT_DECISIONS.DENY);
  resolvePendingSso(PROMPT_DECISIONS.DENY);
}
