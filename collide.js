// Gemeinsame Kollision für Spieler UND Bodengegner – damit gilt für alle dieselbe Physik:
//  * Paletten, Big Bags, LKW-Anhänger und Führerhäuser sind massive Blöcke.
//  * Man kann nie seitlich durch oder vorbei laufen – man muss springen.
//  * Eine kleine Kanten-Hilfe gilt nur in der LUFT (Sprung knapp über die Kante),
//    nie beim Laufen am Boden.
//  * Plattformen (oneWay) sind nur von oben betretbar.
export const LEDGE_ASSIST = 16;   // px, wie knapp ein Sprung über eine Kante noch "hochgezogen" wird

const overlaps = (b, o) =>
  b.x < o.x + o.w && b.x + b.w > o.x && b.y < o.y + o.h && b.y + b.h > o.y;

/** Nach horizontaler Bewegung aufrufen. Gibt zurück: 1 = Wand rechts, -1 = Wand links, 0 = frei. */
export function resolveX(b, obstacles, assist = true) {
  let hit = 0;
  for (const o of obstacles) {
    if (o.oneWay || o.disabled || !overlaps(b, o)) continue;
    const penetration = b.y + b.h - o.y;          // wie tief ist der Fuß in der Oberkante
    if (assist && penetration <= LEDGE_ASSIST && b.vy > -150 && !b.onGround) {
      b.y = o.y - b.h;                            // knapp über die Kante gesprungen -> oben landen
      b.vy = 0;
      continue;
    }
    if (b.x + b.w / 2 < o.x + o.w / 2) { b.x = o.x - b.w; hit = 1; }
    else { b.x = o.x + o.w; hit = -1; }
  }
  return hit;
}

/** Nach vertikaler Bewegung aufrufen. Gibt das Hindernis zurück, auf dem gelandet wurde (oder null). */
export function resolveY(b, obstacles, prevBottom, inset = 0) {
  let best = null;
  if (b.vy < 0) return null;
  for (const o of obstacles) {
    if (o.disabled) continue;
    const hOverlap = b.x + b.w - inset > o.x && b.x + inset < o.x + o.w;
    if (!hOverlap) continue;
    if (prevBottom <= o.y + 16 && b.y + b.h >= o.y && (!best || o.y < best.y)) best = o;
  }
  if (best) { b.y = best.y - b.h; b.vy = 0; }
  return best;
}
