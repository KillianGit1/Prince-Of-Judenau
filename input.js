// Gemeinsamer Eingabezustand: Tastatur + Touch-Buttons werden zusammengeführt.
export const kb = { left: false, right: false, up: false, down: false, attack: false, shoot: false };
export const touch = { left: false, right: false, up: false, down: false, attack: false, shoot: false };

export function getInput() {
  return {
    left: kb.left || touch.left,
    right: kb.right || touch.right,
    up: kb.up || touch.up,
    down: kb.down || touch.down,
    attack: kb.attack || touch.attack,
    shoot: kb.shoot || touch.shoot
  };
}

const KEYMAP = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'up', KeyW: 'up', Space: 'up',
  ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'attack', KeyK: 'attack', KeyZ: 'attack', KeyX: 'attack', Enter: 'attack',
  KeyF: 'shoot', KeyL: 'shoot'
};

export function bindKeyboard({ onAttack, onReset, onUnlock, onInteract }) {
  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;   // z. B. Namenseingabe
    const act = KEYMAP[e.code];
    if (act || e.code === 'KeyR' || e.code === 'KeyE') e.preventDefault();
    onUnlock && onUnlock();
    if (act) {
      kb[act] = true;
      if (act === 'attack' && !e.repeat) onAttack && onAttack();
    }
    if (e.code === 'KeyR' && !e.repeat) onReset && onReset();
    if (e.code === 'KeyE' && !e.repeat) onInteract && onInteract();
  });
  window.addEventListener('keyup', (e) => {
    const act = KEYMAP[e.code];
    if (act) kb[act] = false;
  });
  window.addEventListener('blur', () => {
    for (const k of Object.keys(kb)) kb[k] = false;
  });
}
