// Online-Bestenliste (Supabase REST-API, ohne Zusatzbibliothek).
// Zugangsdaten: leaderboard-config.js im Hauptordner. Tabelle: leaderboard/supabase.sql.
const NAME_KEY = 'pj_lb_name';
const submitted = new Set();          // Run-IDs, die schon eingetragen wurden (kein Doppel-Eintrag)

const cfg = () => window.PJ_LEADERBOARD || {};

export function isConfigured() {
  const c = cfg();
  return Boolean(c.url && c.key);
}

// ---------------------------------------------------------------- Datenbank
function headers(extra) {
  const key = String(cfg().key);
  const h = Object.assign({ apikey: key }, extra || {});
  // Alte "anon"-Schlüssel sind JWTs und dürfen als Bearer mitgesendet werden;
  // neue "sb_publishable_…"-Schlüssel gehören NUR in den apikey-Header.
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}

const endpoint = () => String(cfg().url).replace(/\/+$/, '') + '/rest/v1/scores';

async function call(url, opts) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 9000);
  try {
    const r = await fetch(url, Object.assign({ signal: ctl.signal }, opts));
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return r;
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchTop(sort = 'levels', limit = 20) {
  const order = sort === 'score' ? 'score.desc,levels.desc' : 'levels.desc,score.desc';
  const r = await call(`${endpoint()}?select=name,levels,score&order=${order}&limit=${limit}`, { headers: headers() });
  return r.json();
}

export async function submitScore({ name, levels, score }) {
  await call(endpoint(), {
    method: 'POST',
    headers: headers({ 'Content-Type': 'application/json', Prefer: 'return=minimal' }),
    body: JSON.stringify({ name, levels, score })
  });
}

/** Platz in der aktuellen Sortierung (1 = bester). null, wenn nicht ermittelbar. */
export async function fetchRank(levels, score, sort) {
  try {
    const filter = sort === 'score'
      ? `score=gt.${score}`
      : `or=(levels.gt.${levels},and(levels.eq.${levels},score.gt.${score}))`;
    const r = await call(`${endpoint()}?select=id&${filter}&limit=1`, { headers: headers({ Prefer: 'count=exact' }) });
    const range = r.headers.get('content-range');          // z. B. "0-0/12" oder "*/0"
    const total = range ? parseInt(range.split('/')[1], 10) : NaN;
    return Number.isFinite(total) ? total + 1 : null;
  } catch (_) {
    return null;
  }
}

export function cleanName(raw) {
  return String(raw || '').replace(/[\u0000-\u001f\u007f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
}

// ---------------------------------------------------------------- Oberfläche
const fmt = (n) => Number(n).toLocaleString('de-DE');

function ensureStyle() {
  if (document.getElementById('pjBoardCss')) return;
  const st = document.createElement('style');
  st.id = 'pjBoardCss';
  st.textContent = `
    #pjBoard { position: fixed; inset: 0; z-index: 60; background: rgba(2,6,23,0.9); display: flex; align-items: center; justify-content: center;
      padding: max(10px, env(safe-area-inset-top)) 10px max(10px, env(safe-area-inset-bottom));
      font: 600 14px/1.4 'Trebuchet MS','Segoe UI',system-ui,sans-serif; color: #e2e8f0; user-select: none; -webkit-user-select: none; }
    #pjBoard .panel { width: min(100%, 520px); max-height: 100%; display: flex; flex-direction: column; overflow: hidden; background: #0f172a; border: 2px solid #f5b942; border-radius: 18px; padding: 16px 18px; }
    #pjBoard .head { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin: 0 0 8px; flex: none; }
    #pjBoard h2 { margin: 0; font-size: 20px; color: #fcd34d; }
    #pjBoard .run { background: #111c33; border: 1px solid #334155; border-radius: 12px; padding: 10px 12px; margin: 0 0 10px; }
    #pjBoard .run b { color: #fde68a; }
    #pjBoard .row { display: flex; gap: 8px; margin-top: 8px; }
    #pjBoard input { flex: 1; min-width: 0; font: 600 16px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; padding: 9px 12px; border-radius: 10px; border: 2px solid #475569;
      background: #0b1220; color: #f8fafc; user-select: text; -webkit-user-select: text; }
    #pjBoard input:focus { outline: none; border-color: #f5b942; }
    #pjBoard button { font: 700 14px 'Trebuchet MS','Segoe UI',system-ui,sans-serif; border: 0; border-radius: 10px; padding: 9px 14px; cursor: pointer; }
    #pjBoard .go { background: #f59e0b; color: #0f172a; } #pjBoard .go:disabled { opacity: .5; }
    #pjBoard .sec { background: #1e293b; color: #e2e8f0; }
    #pjBoard .tabs { display: flex; gap: 6px; margin: 4px 0 8px; }
    #pjBoard .tabs button { flex: 1; background: #1e293b; color: #94a3b8; }
    #pjBoard .tabs button.on { background: #334155; color: #fde68a; box-shadow: inset 0 -3px 0 #f59e0b; }
    #pjBoard .list { flex: 1 1 auto; min-height: 110px; overflow: auto; border-radius: 10px; }
    #pjBoard .run, #pjBoard .tabs { flex: none; }
    @media (max-height: 480px) { #pjBoard .panel { padding: 10px 14px; } #pjBoard h2 { font-size: 17px; } #pjBoard .run { padding: 7px 10px; margin-bottom: 6px; } #pjBoard td { padding: 4px 8px; } #pjBoard .tabs { margin: 2px 0 6px; } }
    #pjBoard table { width: 100%; border-collapse: collapse; font-weight: 600; }
    #pjBoard th { text-align: left; color: #94a3b8; font-size: 12px; padding: 4px 8px; position: sticky; top: 0; background: #0f172a; }
    #pjBoard td { padding: 6px 8px; border-top: 1px solid #1e293b; }
    #pjBoard td.n, #pjBoard th.n { text-align: right; font-variant-numeric: tabular-nums; }
    #pjBoard tr.me td { background: rgba(245,185,66,0.18); color: #fde68a; }
    #pjBoard .msg { margin-top: 8px; color: #cbd5e1; min-height: 1.2em; }
    #pjBoard .msg.err { color: #fca5a5; } #pjBoard .msg.ok { color: #86efac; }
    #pjBoard .empty { padding: 18px 8px; text-align: center; color: #94a3b8; }`;
  document.head.appendChild(st);
}

function el(tag, props, children) {
  const n = document.createElement(tag);
  if (props) for (const k of Object.keys(props)) {
    if (k === 'text') n.textContent = props[k];
    else if (k === 'class') n.className = props[k];
    else n.setAttribute(k, props[k]);
  }
  for (const c of children || []) n.appendChild(c);
  return n;
}

/**
 * Öffnet die Bestenliste.
 * payload.entry (optional) = { id, levels, score, valid } -> Eintragen nach einem Run
 */
export function openLeaderboard(game, payload) {
  if (!isConfigured() || document.getElementById('pjBoard')) return;
  ensureStyle();
  const entry = (payload && payload.entry) || null;
  let sort = 'levels';
  let me = null;                         // eigener Eintrag zum Hervorheben
  const events = game && game.events;
  if (events) events.emit('ui:modal', true);

  const root = el('div', { id: 'pjBoard' });
  const panel = el('div', { class: 'panel' });
  root.appendChild(panel);
  const close = el('button', { class: 'sec', type: 'button', text: '✕ Schließen' });
  panel.appendChild(el('div', { class: 'head' }, [el('h2', { text: '🏆 Bestenliste' }), close]));

  // ---- Eintragen
  const msg = el('div', { class: 'msg' });
  if (entry) {
    const box = el('div', { class: 'run' });
    const info = el('div');
    info.innerHTML = `Dein Run: <b>${entry.levels}</b> von 50 Level geschafft · <b>${fmt(entry.score)}</b> Punkte`;
    box.appendChild(info);

    if (!entry.valid) {
      box.appendChild(el('div', { class: 'msg', text: 'Dieser Run zählt nicht für die Bestenliste (er wurde über die Level-Auswahl gestartet, nicht bei Level 1).' }));
    } else if (entry.levels < 1) {
      box.appendChild(el('div', { class: 'msg', text: 'Schaffe mindestens 1 Level, um dich einzutragen.' }));
    } else if (submitted.has(entry.id)) {
      box.appendChild(el('div', { class: 'msg ok', text: 'Dieser Run ist schon eingetragen ✓' }));
    } else {
      let saved = '';
      try { saved = localStorage.getItem(NAME_KEY) || ''; } catch (_) {}
      const input = el('input', { type: 'text', maxlength: '16', placeholder: 'Dein Name', autocomplete: 'off', autocapitalize: 'words', enterkeyhint: 'done', 'aria-label': 'Dein Name' });
      input.value = saved;
      const go = el('button', { class: 'go', type: 'button', text: 'Eintragen' });
      const row = el('div', { class: 'row' }, [input, go]);
      box.appendChild(row);
      box.appendChild(msg);

      const doSubmit = async () => {
        const name = cleanName(input.value);
        if (!name) { msg.className = 'msg err'; msg.textContent = 'Bitte gib einen Namen ein.'; input.focus(); return; }
        go.disabled = true; msg.className = 'msg'; msg.textContent = 'Wird eingetragen …';
        try {
          await submitScore({ name, levels: entry.levels, score: Math.floor(entry.score) });
          submitted.add(entry.id);
          try { localStorage.setItem(NAME_KEY, name); } catch (_) {}
          me = { name, levels: entry.levels, score: Math.floor(entry.score) };
          const rank = await fetchRank(me.levels, me.score, sort);
          row.remove();
          msg.className = 'msg ok';
          msg.textContent = `Eingetragen als ${name}${rank ? ` – Platz ${rank}` : ''} ✓`;
          load();
        } catch (e) {
          go.disabled = false; msg.className = 'msg err';
          msg.textContent = 'Eintragen nicht möglich – bitte Verbindung prüfen und erneut versuchen.';
        }
      };
      go.addEventListener('click', doSubmit);
      input.addEventListener('keydown', (e) => { if (e.key === 'Enter') doSubmit(); });
      setTimeout(() => { try { input.focus({ preventScroll: true }); } catch (_) {} }, 150);
    }
    panel.appendChild(box);
  }

  // ---- Liste
  const tabs = el('div', { class: 'tabs' });
  const tabLevel = el('button', { type: 'button', class: 'on', text: 'Nach Level' });
  const tabScore = el('button', { type: 'button', text: 'Nach Punkten' });
  tabs.append(tabLevel, tabScore);
  const list = el('div', { class: 'list' });
  panel.append(tabs, list);

  function render(rows) {
    list.textContent = '';
    if (!rows.length) { list.appendChild(el('div', { class: 'empty', text: 'Noch keine Einträge – sei der Erste!' })); return; }
    const t = el('table');
    t.appendChild(el('thead', null, [el('tr', null, [
      el('th', { text: '#' }), el('th', { text: 'Name' }), el('th', { class: 'n', text: 'Level' }), el('th', { class: 'n', text: 'Punkte' })
    ])]));
    const tb = el('tbody');
    let marked = false;
    rows.forEach((r, i) => {
      const mine = !marked && me && r.name === me.name && r.levels === me.levels && r.score === me.score;
      if (mine) marked = true;
      const medal = ['🥇', '🥈', '🥉'][i] || String(i + 1);
      tb.appendChild(el('tr', mine ? { class: 'me' } : null, [
        el('td', { text: medal }), el('td', { text: r.name }),
        el('td', { class: 'n', text: `${r.levels}/50` }), el('td', { class: 'n', text: fmt(r.score) })
      ]));
    });
    t.appendChild(tb);
    list.appendChild(t);
  }

  async function load() {
    list.textContent = '';
    list.appendChild(el('div', { class: 'empty', text: 'Lade Bestenliste …' }));
    try {
      render(await fetchTop(sort, 20));
    } catch (e) {
      list.textContent = '';
      const retry = el('button', { class: 'sec', type: 'button', text: 'Erneut versuchen' });
      retry.addEventListener('click', load);
      list.appendChild(el('div', { class: 'empty' }, [
        el('div', { text: 'Bestenliste gerade nicht erreichbar.' }), el('div', { style: 'margin-top:8px' }, [retry])
      ]));
    }
  }
  const setSort = (s) => {
    sort = s; tabLevel.classList.toggle('on', s === 'levels'); tabScore.classList.toggle('on', s === 'score'); load();
  };
  tabLevel.addEventListener('click', () => setSort('levels'));
  tabScore.addEventListener('click', () => setSort('score'));

  // ---- Schließen
  const onKey = (e) => { if (e.key === 'Escape') closeBoard(); };
  function closeBoard() {
    document.removeEventListener('keydown', onKey);
    root.remove();
    if (events) events.emit('ui:modal', false);
  }
  close.addEventListener('click', closeBoard);
  document.addEventListener('keydown', onKey);

  document.body.appendChild(root);
  load();
}
