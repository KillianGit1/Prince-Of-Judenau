// ============================================================================
//  GRAFIK-AUSTAUSCH: Eigene PNGs hier eintragen – sie ersetzen automatisch die
//  im Code gezeichneten Platzhalter (gleicher Schlüssel = gleiche Rolle).
//
//  Beispiele:
//    images: { 'pallet_84_24': 'assets/pallet.png', 'coin': 'assets/coin.png' }
//    sheets: { 'pj_run': { url: 'assets/prince_run.png', frameWidth: 96, frameHeight: 64 } }
//
//  Schlüssel der Platzhalter (siehe src/textures.js):
//    Figuren:   pj_idle_0..3, pj_run_0..7, pj_crouch_0..1, pj_slash_0..3
//               rat_0..7, mouse_0..7, pigeon_0..7
//    Welt:      ground_0..5 (je Getreideart), silo, bg_grad, dot
//    Objekte:   pallet_<w>_<h>, bigbag_<farbe>_<w>_<h>, trailer_<w>_<h>,
//               cab_<farbe>_<w>_<h>, rope, coin, heart
//    Bosse:     boss<1-5>_walk_0..3, boss<1-5>_windup_0, _charge_0, _jump_0, _smash_0, _stun_0
//               (1=Vinko, 2=Huso, 3=Petru, 4=Markus, 5=Arni; Ankerpunkt = Fußmitte)
//    Rüstung:   <typ>_a1_0..7, _a2_, _a3_ (gepanzerte Monster; typ = rat | mouse | pigeon)
//    Event:     tesla (200x80, Blick nach links; Trefferbox bei x14..186, y18..70)
//    Huso-LKW:  huso_truck_r / huso_truck_l (240x110, Boden bei y=100, Körper bei x 20..220), proj_tire
//    Shop:      shop (160x140, Boden bei y=136), rifle (44x16), proj_pellet (18x8), coin = Euro-Münze
//    Projektile: proj_sack, proj_wave, barrier
//    Ziele:     goal_gate, princess
// ============================================================================
export const ASSETS = {
  images: {},
  sheets: {}
};
