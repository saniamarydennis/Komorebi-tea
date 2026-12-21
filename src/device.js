/**
 * device.js
 * Detects mobile/phone devices vs desktop so Komorebi Tea launches
 * the dedicated large-text Mobile edition on phones and the full
 * 16:9 Phaser 3 edition on desktop. Players can also override manually.
 */

const MODE_OVERRIDE_KEY = 'komorebi_view_mode';

export function getSavedViewModeOverride() {
  try {
    const val = window.localStorage.getItem(MODE_OVERRIDE_KEY);
    return val === 'mobile' || val === 'desktop' ? val : null;
  } catch {
    return null;
  }
}

export function setViewModeOverride(mode) {
  try {
    if (mode === 'mobile' || mode === 'desktop') {
      window.localStorage.setItem(MODE_OVERRIDE_KEY, mode);
    } else {
      window.localStorage.removeItem(MODE_OVERRIDE_KEY);
    }
  } catch {
    // Ignore storage restrictions
  }
}

/**
 * Returns true if the player should receive the dedicated Mobile edition.
 */
export function isMobileMode() {
  const override = getSavedViewModeOverride();
  if (override) {
    return override === 'mobile';
  }

  const ua = navigator.userAgent || '';
  const isPhoneUA = /Android|webOS|iPhone|iPod|BlackBerry|IEMobile|Opera Mini/i.test(ua);
  const w = window.innerWidth || document.documentElement.clientWidth || 1280;
  const h = window.innerHeight || document.documentElement.clientHeight || 720;
  const isCoarse = window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false;

  if (isPhoneUA) return true;
  if (w <= 860) return true;
  if (isCoarse && (w <= 1024 || h <= 520)) return true;

  return false;
}
