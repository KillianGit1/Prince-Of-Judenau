// Spielstand. Im Browser/PWA: localStorage. In einer Capacitor-App kann hier
// später das Preferences-Plugin eingehängt werden (nur diese Datei ändern).
const KEY_LV = 'pj_max_lv';
const KEY_SCORE = 'pj_score';

export function loadSave() {
  let maxUnlocked = 1;
  let score = 0;
  try {
    const lv = parseInt(localStorage.getItem(KEY_LV) || '1', 10);
    if (lv >= 1 && lv <= 50) maxUnlocked = lv;
    const sc = parseInt(localStorage.getItem(KEY_SCORE) || '0', 10);
    if (sc >= 0) score = sc;
  } catch (_) {}
  return { maxUnlocked, score };
}

export function writeSave(maxUnlocked, score) {
  try {
    localStorage.setItem(KEY_LV, String(maxUnlocked));
    localStorage.setItem(KEY_SCORE, String(Math.floor(score)));
  } catch (_) {}
}
