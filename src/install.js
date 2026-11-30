// "Als App installieren": Banner für Handy-Browser (Android: 1 Tipp, iPhone: Anleitung).
// Erscheint nur auf Android/iOS im normalen Browser (nicht in der installierten App,
// nicht per Doppelklick/file://, nicht in der Capacitor-App) und höchstens alle 14 Tage.
const HIDE_KEY = 'pj_install_hide';
const HIDE_DAYS = 14;

const ua = navigator.userAgent || '';
const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const isAndroid = /Android/i.test(ua);
const iosNotSafari = isIOS && /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua);

function isStandalone() {
  return (window.matchMedia && (matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches))
    || navigator.standalone === true;
}

function recentlyHidden() {
  try {
    const t = parseInt(localStorage.getItem(HIDE_KEY) || '0', 10);
    return t && Date.now() - t < HIDE_DAYS * 86400000;
  } catch (_) { return false; }
}

const SHARE_ICON = '<svg viewBox="0 0 24 24" width="20" height="20" style="vertical-align:-4px" fill="none" stroke="#7dd3fc" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>';

function ensureStyle() {
  if (document.getElementById('pjInstallCss')) return;
  const st = document.createElement('style');
  st.id = 'pjInstallCss';
  st.textContent = `
    #pjInstall { position: fixed; z-index: 50; left: 50%; top: calc(env(safe-area-inset-top, 0px) + 62px); transform: translateX(-50%);
      width: min(92vw, 440px); background: rgba(10,15,26,0.96); border: 2px solid #f5b942; border-radius: 16px;
      padding: 14px 16px; color: #f1f5f9; font: 600 14px/1.45 'Trebuchet MS','Segoe UI',system-ui,sans-serif;
      box-shadow: 0 10px 30px rgba(0,0,0,0.6); user-select: none; -webkit-user-select: none; }
    #pjInstall h3 { margin: 0 0 6px; font-size: 16px; color: #fcd34d; }
    #pjInstall p { margin: 0 0 10px; color: #cbd5e1; font-weight: 500; }
    #pjInstall ol { margin: 0 0 10px; padding-left: 20px; color: #e2e8f0; font-weight: 500; }
    #pjInstall li { margin: 3px 0; }
    #pjInstall .row { display: flex; gap: 8px; justify-content: flex-end; }
    #pjInstall button { font: 700 14px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; border: 0; border-radius: 10px; padding: 9px 14px; }
    #pjInstall .go { background: #f59e0b; color: #0f172a; }
    #pjInstall .no { background: #1e293b; color: #e2e8f0; }`;
  document.head.appendChild(st);
}

function showCard(html, buttons) {
  if (document.getElementById('pjInstall')) return;
  ensureStyle();
  const el = document.createElement('div');
  el.id = 'pjInstall';
  el.innerHTML = `${html}<div class="row"></div>`;
  const row = el.querySelector('.row');
  for (const b of buttons) {
    const btn = document.createElement('button');
    btn.className = b.cls; btn.textContent = b.label;
    btn.addEventListener('click', () => { if (b.hide) hide(true); if (b.fn) b.fn(); });
    row.appendChild(btn);
  }
  document.body.appendChild(el);
}

function hide(remember) {
  const el = document.getElementById('pjInstall');
  if (el) el.remove();
  if (remember) { try { localStorage.setItem(HIDE_KEY, String(Date.now())); } catch (_) {} }
}

export function initInstall() {
  const isMobile = isIOS || isAndroid;
  const web = location.protocol === 'http:' || location.protocol === 'https:';
  const inNativeApp = Boolean(window.Capacitor);                 // in der Android-App kein Banner
  if (!isMobile || !web || inNativeApp || isStandalone() || recentlyHidden()) return;

  let deferred = null;
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e;
    hide(false);
    showCard(
      '<h3>📲 Als App installieren</h3><p>Prince Of Judenau im Vollbild spielen – ohne Browserleiste, auch offline. Ein Tipp genügt.</p>',
      [
        { cls: 'no', label: 'Später', hide: true },
        { cls: 'go', label: 'Installieren', fn: async () => {
          hide(false);
          try { deferred.prompt(); await deferred.userChoice; } catch (_) {}
          deferred = null;
        } }
      ]
    );
  });
  window.addEventListener('appinstalled', () => hide(true));

  if (isIOS) {
    setTimeout(() => {
      showCard(
        `<h3>📲 Als App installieren</h3>
         <ol>
           <li>Tippe auf <b>Teilen</b> ${SHARE_ICON} (in Safari unten in der Leiste)</li>
           <li>Wähle <b>„Zum Home-Bildschirm"</b></li>
           <li>Tippe auf <b>„Hinzufügen"</b> – fertig!</li>
         </ol>
         ${iosNotSafari ? '<p>Fehlt der Menüpunkt, öffne diese Seite bitte in <b>Safari</b>.</p>' : ''}`,
        [{ cls: 'go', label: 'Verstanden', hide: true }]
      );
    }, 3500);
  } else {
    // Android: Falls der Browser kein Installations-Ereignis schickt (z. B. Firefox), kurze Anleitung zeigen
    setTimeout(() => {
      if (deferred) return;
      showCard(
        '<h3>📲 Als App installieren</h3><p>Tippe oben rechts auf <b>⋮</b> und wähle <b>„App installieren"</b> bzw. <b>„Zum Startbildschirm hinzufügen"</b>.</p>',
        [{ cls: 'go', label: 'OK', hide: true }]
      );
    }, 6000);
  }
}
