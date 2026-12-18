# Prince Of Judenau

2.5D-Arcade-Jump'n'Run im Getreidespeicher – 50 Level, Prinzessin retten in Level 50.
Gebaut mit **Phaser 3**, läuft im Browser sowie auf iOS und Android (als installierbare Web-App/PWA).

## Spielen & Steuerung
| Aktion | Touch | Tastatur |
|---|---|---|
| Laufen | ◀ ▶ | A / D oder Pfeiltasten |
| Springen | ▲ SPRUNG | W / Pfeil hoch / Leertaste |
| Blocken (geduckt, pariert Frontalangriffe) | ▼ BLOCK | S / Pfeil runter |
| Schwert | ⚔ SCHWERT oder Tipp irgendwo auf den Bildschirm | **Mausklick irgendwo im Spiel** (gedrückt halten = Dauerschlag) · J / K / Z / X / Enter |
| Luftdruckgewehr schießen (nach Kauf) | 🔫-Knopf | **Rechtsklick** (zur Klickseite) · F / L |
| Händler ansprechen | 🛒-Knopf beim Händler | Händler anklicken · E |
| Level neu starten | ↻ | R |

Auf Gegner springen (Stomp) oder sie mit dem Schwert treffen. Multi-Touch: Laufen, Springen und Schlagen gleichzeitig.

## Herzen & Game Over
- Du startest mit **5 roten Herzen**. Es gibt **keine Checkpoints**.
- **Rotes Herz einsammeln**: +1 rotes Herz. Sind die roten Herzen schon voll, bekommst du stattdessen **+1 blaues Schild-Herz**. Ein Level zu beenden gibt **kein** Herz.
- Maximal **5 rote und 5 blaue** Herzen. Blaue Herzen lassen sich nach dem Verlust nicht wieder auffüllen.
- Bei Schaden (Gegner, Grubensturz) geht **zuerst ein blaues**, dann ein rotes Herz verloren. Nach einem Grubensturz startest du an der letzten sicheren Bodenstelle.
- Sind alle roten Herzen weg: **Game Over** – es gibt nur eine Option: ganz von vorne anfangen (Level 1, 5 rote Herzen, Punkte 0).
- Herzen und Schilde werden ins nächste Level mitgenommen (ohne Auffüllen).
- Für Punkte (Monster besiegen, Herzen, Levelabschluss, Boss) erscheint kurz ein „+Punkte"-Popup an der Stelle.

## Aufs Handy bringen (Android & iPhone) – in 3 Schritten
1. **Hochladen:** Auf [github.com](https://github.com) oben rechts **+ → New repository** (Name z. B. `prince-of-judenau`, „Public"), dann **„uploading an existing file"** anklicken und den **gesamten Inhalt des entpackten Ordners** in das Fenster ziehen → unten **Commit changes**.
   *(Mehr als 100 Dateien auf einmal? Dann in zwei Runden hochladen. Auf dem Mac versteckte Ordner wie `.github` sind für die Handy-Version nicht nötig.)*
2. **Veröffentlichen:** Im Repo **Settings → Pages → Source: „Deploy from a branch" → Branch `main`, Ordner `/ (root)` → Save.**
3. **Link öffnen:** Nach ca. 1 Minute steht oben auf der Pages-Seite dein Link (`https://<name>.github.io/prince-of-judenau/`). Hänge `install.html` an – **am PC** zeigt diese Seite einen **QR-Code**, den du mit dem Handy scannst.

**Installieren auf dem Handy – ein Tipp:**
- **Android (Chrome):** Im Spiel erscheint ein Banner **„Installieren"** → antippen. (Alternativ ⋮ → „App installieren".)
- **iPhone (Safari):** Im Spiel erscheint eine Kurz-Anleitung: **Teilen → „Zum Home-Bildschirm" → „Hinzufügen"**.

Danach startet das Spiel wie eine App im Vollbild und läuft offline. Es braucht weder Store noch Konto beim Spielen.

> Ohne GitHub geht es auch mit jedem Hoster für statische Seiten (z. B. Netlify Drop: Ordner per Drag & Drop hochladen). Wichtig ist nur, dass die Adresse mit `https://` beginnt.

### Android-APK zum Direkt-Download (optional)
Für Android kannst du zusätzlich eine echte Installationsdatei (`.apk`) erzeugen lassen:
1. Lade auch den Ordner `.github` hoch (Mac: im Finder **Cmd + Shift + .** blendet versteckte Ordner ein).
2. Repo → Tab **Actions → „Android APK bauen" → Run workflow**.
3. Nach einigen Minuten: Lauf anklicken → unten bei **Artifacts** die `prince-of-judenau-apk` herunterladen (ZIP mit der APK), aufs Handy schicken und öffnen. Android fragt einmal nach „Installation aus unbekannten Quellen".
Tipp: Ein Tag wie `v1.0` (Repo → Releases → „Create a new release") legt die APK zusätzlich als Download unter **Releases** ab.

*Die APK ist eine Debug-Version (nicht für den Play Store). Auf dem iPhone ist ein Datei-Download außerhalb des App Stores nicht möglich – dort ist die Home-Bildschirm-Installation der Weg (App Store/TestFlight würde einen Apple-Developer-Account für 99 $/Jahr brauchen).*

## Online-Bestenliste
Nach jedem Run (Game Over oder Sieg) kannst du dich mit **Namen, geschafften Leveln und Punkten** in eine weltweite Bestenliste eintragen. Sie lässt sich nach **Level** oder **Punkten** sortieren und ist jederzeit über den **🏆-Button** oben im Spiel einsehbar.

- Ein *Run* geht vom Start bei Level 1 bis Game Over oder Sieg. Die Punkte zählen pro Run (Start bei 0).
- Eintragen kannst du dich ab **1 geschafftem Level**. Wer über die **Level-Auswahl** startet, kann die Liste nur ansehen (zählt nicht).
- Ein Run lässt sich nur **einmal** eintragen.

### Einmalig einrichten (ca. 10 Minuten, kostenlos)
Die Bestenliste speichert die Daten bei [Supabase](https://supabase.com) (kostenloser Tarif). Ohne Einrichtung bleibt sie im Spiel unsichtbar – alles andere funktioniert wie bisher.
1. **Konto & Projekt:** Auf supabase.com registrieren → **New project** (Name z. B. `prince-of-judenau`, ein Datenbank-Passwort vergeben und notieren, Region z. B. Frankfurt) → ca. 2 Minuten warten.
2. **Tabelle anlegen:** Links **SQL Editor → New query** → den kompletten Inhalt von `leaderboard/supabase.sql` einfügen → **Run**.
3. **Zugangsdaten kopieren:** **Project Settings → API Keys** (bzw. „Data API"): die **Project URL** (`https://xxxx.supabase.co`) und den **Publishable key** (`sb_publishable_…`; bei älteren Projekten der `anon`-Key) kopieren. *Den „secret"-/„service_role"-Key niemals verwenden oder weitergeben.*
4. **Eintragen:** Auf GitHub die Datei `leaderboard-config.js` öffnen → Stift-Symbol (Edit) → bei `url` und `key` einfügen → **Commit changes**. Nach 1–2 Minuten ist die Bestenliste im Spiel aktiv (ggf. Seite neu laden). Es ist **kein Neubau nötig**.

### Gut zu wissen
- **Pause:** Kostenlose Supabase-Projekte werden bei geringer Aktivität über 7 Tage pausiert. Dann ist die Bestenliste „nicht erreichbar", bis du im Supabase-Dashboard **Resume project** klickst (Daten bleiben erhalten). Regelmäßiges Spielen hält das Projekt aktiv.
- **Schummeln:** Ein Spiel im Browser lässt sich nicht fälschungssicher machen. Die Datenbank-Regeln lassen nur plausible Werte zu (z. B. höchstens 20 000 Punkte pro geschafftem Level, Name 1–16 Zeichen), niemand kann Einträge ändern oder löschen. Unpassende Einträge löschst du selbst im Dashboard unter **Table Editor → scores**.
- **Datenschutz:** Die Liste ist öffentlich. Spieler sollten Spitznamen statt echter Namen verwenden.

## Gepanzerte Monster
Mit steigendem Level bekommen Mäuse, Ratten und Tauben mehr HP als in der Ursprungsversion (Ratte 2, Maus 1, Taube 1). Diese Extra-HP erkennst du an einer **sichtbaren Rüstung**:

| Level | Rüstung | Aussehen |
|---|---|---|
| 1–16 | keine | normale Monster |
| 17–32 | Stufe 1 | Eisenhelm und Rückenpanzer |
| 33–48 | Stufe 2 | Stahlpanzer mit rotem Helmbusch und Brustplatte |
| 49–50 | Stufe 3 | schwarz-goldene Rüstung mit Stacheln und Hörnern |

Zu Beginn von Level 17, 33 und 49 weist ein Hinweis darauf hin. Treffer auf die Rüstung klirren metallisch. Sobald die Extra-HP aufgebraucht sind, **bricht die Rüstung** ab (Funken) und das Monster ist normal verwundbar.

## Event „Da Chef kummt!"
In **jedem Level** (auch in Boss-Leveln, dort zur Hälfte mitten im Bosskampf) besteht eine Chance von **5 %**, dass ein Event startet:
1. Eine Warnung **„Da Chef kummt!"** erscheint (roter Rahmen, Pfeile am rechten Bildrand, Alarmton, ca. 2,4 s).
2. Danach rast ein **grauer Tesla** (mit dem Chef am Steuer: Mann mit kurzen braunen Haaren) sehr schnell von **rechts nach links** durchs Bild.
3. Er **zerstört alle Strukturen** auf seinem Weg (Paletten, Big Bags, LKW). Schwebende Plattformen über Wagenhöhe bleiben heil.
4. Trifft er **Monster oder Bosse**, machen sie **5 HP Schaden**. Trifft er **dich**, verlierst du **5 Herzen** (zuerst blaue, dann rote; bei zu wenigen Herzen ist Game Over).
5. **Drüberspringen** rettet dich. Das Zeitfenster zum Absprung ist kurz, springe, sobald der Wagen am Bildrand auftaucht.
6. Sobald er links aus dem Bild fährt, verschwindet er.

Die Wahrscheinlichkeit ändert man in `CHEF_CHANCE`, Tempo/Schaden/Warnzeit in `CHEF` (beides in `src/config.js`).

## Geld & Shop
- **Euro statt Punkte:** Jede Münze gibt **1 €** (keine Punkte). Der Kontostand steht im HUD (`€ 12`).
- **So kommt Geld zusammen:**
  - **1 Münze pro Level** liegt am Boden.
  - **Jeder Boss lässt 10 Münzen fallen** (sie springen aus ihm heraus und müssen eingesammelt werden).
  - **Besiegte Monster lassen eine Münze herausspringen: Ratte 1 €, Taube 1 €, Maus 0 €.** Egal, wer sie besiegt (Schwert, Gewehr, Draufspringen, Tesla) und egal, ob gepanzert. Monster, die in eine Grube fallen, lassen nichts fallen.
- **Der Händler** erscheint **nach jedem Bosskampf (Level 10, 20, 30, 40)** in der Arena neben dem Tor. Geh zu ihm und tippe auf den 🛒-Knopf (PC: Taste **E** oder den Händler anklicken). Du kannst so oft einkaufen, wie du willst, bevor du durch das Tor gehst.
- **Maximal verdienbar** (alles eingesammelt, alle Ratten und Tauben besiegt): 46 € bis Shop 1, 111 € bis Shop 2, 195 € bis Shop 3, 306 € bis Shop 4. Alles zusammen kostet 370 € – man muss auswählen.

| Angebot | Wirkung | Preis |
|---|---|---|
| 🔫 Luftdruckgewehr | schießt geradeaus (1 Schaden), inkl. 10 Schuss | 38 € |
| 🎯 Munition (statt Gewehr, wenn du es schon hast) | +10 Schuss, maximal 40 | 9 € |
| 📏 Schwert: Reichweite | +25 % pro Stufe, 3 Stufen | 23 / 38 / 60 € |
| ⚔️ Schwert: Schaden | +1 Schaden pro Schlag, 2 Stufen | 45 / 83 € |
| 👟 Sprungschuhe | +12 % Sprunghöhe pro Stufe, 2 Stufen | 30 / 53 € |

Geld, Munition und Upgrades gelten **pro Run** (Game Over oder „Von vorne anfangen" setzt alles zurück). Beim Level-Neustart (↻/R) werden Geld und Käufe auf den Stand vom Levelbeginn zurückgesetzt, damit man Münzen nicht durch Neustarten farmen kann. Preise und Beute stehen in `SHOP`, `BOSS_COINS` und `ENEMY_COINS` in `src/config.js`.

## Bosse
Am Ende von Level **10, 20, 30, 40** wartet ein Mini-Boss, in **Level 50** der End-Boss. Betrittst du die Arena am Levelende, erscheint der Boss, hinter dir wird abgesperrt (kein Zurück) und oben erscheint seine **Lebensleiste**. Das Tor (bzw. in Level 50 Turm und Prinzessin) öffnet sich erst, wenn der Boss besiegt ist. Vor und in der Arena liegen rote Herzen.

| Level | Boss | Leben | Angriffe |
|---|---|---|---|
| 10 | Huso | 16 | rollender LKW-Reifen, **LKW-Überfahrangriff** |
| 20 | Vinko | 26 | Sturmangriff + Sprung mit Schockwellen |
| 30 | Petru | 38 | + Sack-Würfe |
| 40 | Markus | 52 | + ruft Mäuse |
| 50 | Arni | 75 | alle Angriffe, schnellster Boss, zwei Wutstufen |

- **Huso (Level 10)** ist LKW-Fahrer (graue Haare, Bauch, Warnweste, Schraubenschlüssel). Er hat zwei Angriffe: Er rollt einen **LKW-Reifen** über den Boden (überspringen) und setzt sich regelmäßig in seinen **weißen LKW** („Huso Islamovic Transporte", Kennzeichen EU 797 BX): Er läuft auf die andere Arena-Seite, steigt ein, lässt den Motor aufheulen (Vorwarnung) und rast dann auf dich zu – **überspringen!** Wer überfahren wird, verliert 2 Herzen (nicht blockbar). Im LKW ist er unverwundbar; nach dem Aufprall an der Arena-Wand steigt er betäubt aus, dann kannst du ihn angreifen. Zwischen zwei LKW-Fahrten liegen mindestens ca. 7 Sekunden (wütend ca. 5); dazwischen wirft er Reifen. Er sitzt nur etwa ein Fünftel der Kampfzeit im LKW.
- **Treffen:** Schwert oder von oben draufspringen (je 1 Leben). Nach einem Sturmangriff gegen die Wand ist der Boss kurz betäubt.
- **Ausweichen:** Sturmangriffe nach dem roten Aufblinken überspringen, Schockwellen überspringen, Säcke umlaufen.
- Unter 50 % Leben werden Bosse **wütend** (schneller, kürzere Pausen, bei Wut Doppelsprung); Arni rastet bei 25 % ein zweites Mal aus.
- Werte (Leben, Tempo, Pausen, Angriffe) stehen gesammelt in `BOSS_DEFS` in `src/config.js` (Husos LKW: `HUSO_TRUCK`), der Kampfablauf in `src/boss.js`.

## Auf dem PC starten (am einfachsten)
**Doppelklick auf `index.html`** – fertig. Das Spiel läuft direkt im Browser (Chrome, Edge, Firefox, Safari), ohne Server und ohne Installation. Tastatursteuerung siehe oben.

> Die Installation als App gibt es nur über die Web-Version (https), nicht beim Doppelklick.

## Weiterentwickeln
Der Quellcode liegt in `src/` (getrennte Module). `index.html` lädt aber die gebündelte Datei `dist/game.js`.
**Nach jeder Änderung an `src/` einmal bauen** (benötigt [Node.js](https://nodejs.org), sonst keine Pakete):
```bash
node tools/build.mjs      # oder: npm run build
```
Das erzeugt `dist/game.js` neu. `dist/game.js` muss im Repo liegen (so ist es im Paket schon), damit sowohl der Doppelklick-Start als auch die GitHub-Seite funktionieren.

## Projektstruktur
```
index.html            Einstieg (lädt vendor/phaser.min.js + dist/game.js) – per Doppelklick startbar
dist/game.js          gebündelter Spielcode (erzeugt von tools/build.mjs)
tools/build.mjs       Bundler (nur Node.js nötig)
manifest.webmanifest  PWA-Metadaten      sw.js  Offline-Cache (bei Updates VERSION erhöhen)
install.html          Spielen & Installieren: QR-Code für den PC, Anleitung für Android/iPhone
leaderboard-config.js Zugangsdaten der Online-Bestenliste (direkt auf GitHub editierbar)
leaderboard/          supabase.sql = Datenbank-Einrichtung der Bestenliste
vendor/               Phaser 3.90 + QR-Code-Bibliothek (lokal, kein CDN nötig)
icons/                App-Icons
assets/               HIER kommen später deine Grafiken/Sounds hin
src/
  main.js             Phaser-Konfiguration, Skalierung (scharf auf Retina), Service Worker
  config.js           Getreidearten (Boden-Eigenschaften), Konstanten
  levels.js           Deterministischer Generator für alle 50 Level (reine Daten)
  logic.js            Physik, Kampf, Gegner-KI, Fortschritt – ohne Phaser-Abhängigkeit
  boss.js             Boss-Kämpfe (Auslöser, Angriffsmuster, Projektile, Tod)
  install.js          Installations-Banner für Handy-Browser
  leaderboard.js      Online-Bestenliste (Datenbank-Zugriff + Eintragen-Fenster)
  input.js / save.js  Eingabe (Tastatur+Touch) / Spielstand (localStorage)
  audio.js            Retro-Sounds per Web Audio
  textures.js         Platzhalter-Grafiken (prozedural gezeichnet)
  assets.js           ← Eigene PNGs eintragen, sie ersetzen die Platzhalter
  scenes/             BootScene (Laden) · GameScene (Welt) · UIScene (HUD, Touch-Buttons, Menüs)
```

## Bessere Grafiken einbauen
Logik und Darstellung sind getrennt: `logic.js` kennt keine Grafik, `GameScene` zeigt nur Sprites an.
Jedes Objekt nutzt einen **Textur-Schlüssel**. Trägst du in `src/assets.js` ein PNG unter demselben
Schlüssel ein, wird der gezeichnete Platzhalter automatisch übersprungen:
```js
export const ASSETS = {
  images: { coin: 'assets/coin.png', pj_idle_0: 'assets/prince_idle.png' },
  sheets: {}
};
```
Schlüsselliste steht oben in `src/assets.js` (Prinz: `pj_idle_0..3`, `pj_run_0..7`, `pj_crouch_0..1`, `pj_slash_0..3`;
Gegner: `rat_0..7`, `mouse_0..7`, `pigeon_0..7`; Boden: `ground_0..5`; usw.).
Hinweis: Hitboxen sind in `logic.js`/`levels.js` fest, Sprites werden daran ausgerichtet (Prinz: Ankerpunkt Oberkante-Mitte der Hitbox).

## Store-Veröffentlichung (optional, später)
- **Google Play:** Die APK-Vorlage (`tools/build-android.sh`) lässt sich auf eine signierte AAB umstellen (einmalig 25 $ Entwicklerkonto).
- **App Store (iOS):** nur mit Apple-Developer-Account (99 $/Jahr) und Xcode (Mac); Capacitor unterstützt das ebenfalls.
- Der Spielstand-Speicher ist in `src/save.js` gekapselt und lässt sich dort auf Capacitor-Preferences umstellen.

## Physik-Regeln (einheitlich)
- Paletten, Big Bags, LKW-Anhänger und Führerhäuser sind **massive Blöcke**: Man kann nie seitlich durch oder vorbei laufen, man muss springen.
- Dieselbe Kollision (`src/collide.js`) gilt für den Prinzen **und** für Mäuse/Ratten (sie drehen an Hindernissen um); Tauben fliegen nicht durch Blöcke.
- Schwebende Paletten-Plattformen und der Turm in Level 50 sind nur von oben betretbar.
- Der Level-Generator hält vor/hinter jeder Grube Platz für Anlauf und Landung frei.

## Bekannte Punkte
- Schriften sind System-Schriften (keine externen Webfonts, damit offline alles funktioniert).
- Phaser steckt als Datei in `vendor/` (Version 3.90.0, MIT-Lizenz).
