/**
 * save.js
 * Persistent localStorage save manager with schema defaults, corruption protection,
 * and day-start snapshots so "Retry Day" restores cleanly to the start of the current day.
 */

import { GAME_CONFIG } from './config.js';

export function createDefaultSave() {
  return {
    version: 1,
    day: 1,
    coins: GAME_CONFIG.STARTING_COINS,
    bestDay: 1,
    totalServed: 0,
    graceDaysUsed: 0,
    ownedUpgrades: [],
    unlockedIngredients: [],
    discoveredSecrets: [],
    decorOwned: ['wall_cream', 'floor_oak'],
    decorEquipped: {
      wallpaper: 'wall_cream',
      flooring: 'floor_oak',
      furniture: [],
      plants: [],
    },
    settings: {
      musicMuted: false,
      sfxMuted: false,
    },
  };
}

/**
 * Safely merges parsed data with default schema to protect against missing fields.
 */
function normalizeSave(raw) {
  const def = createDefaultSave();
  if (!raw || typeof raw !== 'object') return def;

  return {
    version: 1,
    day: Number.isFinite(raw.day) && raw.day >= 1 ? Math.floor(raw.day) : def.day,
    coins: Number.isFinite(raw.coins) && raw.coins >= 0 ? Math.floor(raw.coins) : def.coins,
    bestDay: Number.isFinite(raw.bestDay) && raw.bestDay >= 1 ? Math.floor(raw.bestDay) : def.bestDay,
    totalServed: Number.isFinite(raw.totalServed) && raw.totalServed >= 0 ? Math.floor(raw.totalServed) : 0,
    graceDaysUsed: Number.isFinite(raw.graceDaysUsed) ? Math.max(0, Math.floor(raw.graceDaysUsed)) : 0,
    ownedUpgrades: Array.isArray(raw.ownedUpgrades) ? [...new Set(raw.ownedUpgrades)] : [],
    unlockedIngredients: Array.isArray(raw.unlockedIngredients) ? [...new Set(raw.unlockedIngredients)] : [],
    discoveredSecrets: Array.isArray(raw.discoveredSecrets) ? [...new Set(raw.discoveredSecrets)] : [],
    decorOwned: Array.isArray(raw.decorOwned)
      ? [...new Set(['wall_cream', 'floor_oak', ...raw.decorOwned])]
      : [...def.decorOwned],
    decorEquipped: {
      wallpaper: raw.decorEquipped?.wallpaper || 'wall_cream',
      flooring: raw.decorEquipped?.flooring || 'floor_oak',
      furniture: Array.isArray(raw.decorEquipped?.furniture) ? [...new Set(raw.decorEquipped.furniture)] : [],
      plants: Array.isArray(raw.decorEquipped?.plants) ? [...new Set(raw.decorEquipped.plants)] : [],
    },
    settings: {
      musicMuted: Boolean(raw.settings?.musicMuted),
      sfxMuted: Boolean(raw.settings?.sfxMuted),
    },
  };
}

export function loadSave() {
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.SAVE_KEY);
    if (!raw) return createDefaultSave();
    return normalizeSave(JSON.parse(raw));
  } catch {
    return createDefaultSave();
  }
}

export function writeSave(data) {
  const clean = normalizeSave(data);
  try {
    window.localStorage.setItem(GAME_CONFIG.SAVE_KEY, JSON.stringify(clean));
  } catch {
    // Storage quota or private mode fallback — keep playing gracefully
  }
  return clean;
}

export function hasExistingSave() {
  try {
    return Boolean(window.localStorage.getItem(GAME_CONFIG.SAVE_KEY));
  } catch {
    return false;
  }
}

export function resetSave() {
  const fresh = createDefaultSave();
  writeSave(fresh);
  try {
    window.localStorage.removeItem(GAME_CONFIG.DAY_SNAPSHOT_KEY);
  } catch {
    // Ignore storage errors
  }
  return fresh;
}

/**
 * Stores a snapshot of save state at the beginning of a day so Retry Day works seamlessly.
 */
export function saveDaySnapshot(data) {
  try {
    window.localStorage.setItem(GAME_CONFIG.DAY_SNAPSHOT_KEY, JSON.stringify(normalizeSave(data)));
  } catch {
    // Ignore storage errors
  }
}

export function loadDaySnapshot() {
  try {
    const raw = window.localStorage.getItem(GAME_CONFIG.DAY_SNAPSHOT_KEY);
    if (!raw) return null;
    return normalizeSave(JSON.parse(raw));
  } catch {
    return null;
  }
}
