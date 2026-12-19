# Starfall Command — Design / Plan

Mobile-first sci-fi RTS prototype. One self-contained HTML file, canvas-rendered, portrait phone-fit. All names, factions, units, art, and audio are original; the design references only generic 1990s RTS systems (harvest economy, supply cap, production buildings, counters, attack waves).

## 1. Systems reverse-engineered from 90s RTS (generic)

Classic 90s RTS games share a small set of load-bearing systems. Starfall Command implements these, nothing franchise-specific:

| System | Generic form |
|---|---|
| Harvest loop | Workers gather a crystal resource from nodes, carry it back to a command center, deposit, repeat |
| Supply cap | Each unit costs supply; pylons raise the cap; production blocks at cap |
| Production buildings | Separate structures train separate unit tiers; queues with build times |
| Building placement | Ghost preview, validity check (bounds/overlap), cost paid up front, construction time, cancel |
| Static defense | Buildable turret that auto-fires |
| Unit counters | Rock-paper-scissors damage roles: anti-fast, anti-armor, anti-building |
| Orders | Move, attack-move, stop, hold position |
| Camera + minimap | World larger than screen; pan; minimap shows units/buildings, tap to jump |
| Enemy base AI | Opposing base with its own economy abstraction, production, defense, and timed attack waves |
| Win/lose | Destroy the enemy base / lose yours; end screen with stats |
| Alerts & objective | On-screen warnings (under attack, supply blocked) and a stated objective |

Explicitly **not** in v1: fog of war, a second playable faction, campaign, multiplayer.

## 2. How each system translated for mobile touch

- **Portrait phone-fit first.** Canvas fills the phone screen with no zooming; HUD is thumb-reachable at the bottom, minimap and resources at the top. The map is larger than the screen, so camera pan is core, not optional.
- **Drag to pan, minimap to jump.** One-finger drag on empty ground pans the camera; tapping/dragging on the minimap moves the view instantly. No edge-scroll (no mouse), no keyboard hotkeys.
- **Tap = context order ("smart tap").** With units selected, tapping ground = move, tapping an enemy = attack. Dedicated buttons remain for attack-move, stop, and hold for players who want explicit control.
- **Big selection helpers instead of drag-box precision.** Tap selects a unit/building; buttons select all army or all idle workers. Fine drag-box selection is unreliable on a phone, so v1 leans on these.
- **Placement by ghost + confirm.** Choosing a building shows a placement ghost that follows the finger, tinted valid/invalid; tap confirms, cancel button aborts. Cost, construction time, and validity are shown before committing.
- **Production as large tap targets.** Train buttons show cost, supply, and train time; disabled state when unaffordable or supply-capped; queue progress is a visible bar.
- **Readable combat.** Health bars over units/buildings, projectile tracers, hit flashes, and death effects so a small screen still reads clearly. Unit separation prevents stacking into an unreadable blob.
- **Generated audio, mutable.** Web Audio synth effects (no sampled assets), with a mute toggle — phone speakers and public places demand it.
- **Speed toggle.** 1x/2x so a phone session can finish a match in minutes.
- **Pause / restart / title / how-to** as first-class screens, since mobile sessions get interrupted.

## 3. Controls

| Action | Input |
|---|---|
| Select unit/building | Tap it |
| Move / attack (smart tap) | With selection, tap ground / tap enemy |
| Attack-move, stop, hold | Order buttons, then tap target (attack-move) |
| Pan camera | Drag on empty ground |
| Jump camera | Tap/drag on minimap |
| Select all army / idle workers | HUD buttons |
| Build | Select worker → build menu → placement ghost → tap to confirm / cancel |
| Train | Select production building → tap unit button (queue) |
| Pause, restart, speed, mute | HUD buttons |
| Difficulty | Chosen on title screen: Easy / Normal / Hard |

## 4. Units and counter chart

Player roster (all original):

- **Worker** — harvests crystals, builds structures. Weak in combat.
- **Trooper** — light infantry, cheap, fast to train.
- **Lancer** — heavy/sniper infantry, long range, anti-armor.
- **Dart Raider** — fast raider vehicle, harasses workers and soft targets.
- **Bastion Mech** — slow siege mech, very strong vs buildings.

Buildings: **Command Spire** (deposit point, trains workers), **Supply Pylon** (raises supply cap), **Barracks** (Trooper, Lancer), **War Foundry** (Dart Raider, Bastion Mech), **Arc Turret** (static defense).

Counter triangle: **light beats fast, heavy beats armor, siege beats buildings.**

| Attacker ↓ / Target → | Worker | Trooper (light) | Lancer (heavy) | Dart Raider (fast) | Bastion Mech (siege/armor) | Buildings |
|---|---|---|---|---|---|---|
| Trooper | Good | Even | Weak | **Strong** | Weak | Weak |
| Lancer | Good | Good | Even | Weak (outrun) | **Strong** | Weak |
| Dart Raider | **Strong** | Weak | Good if it closes | Even | Weak | Weak |
| Bastion Mech | Good | Good | Weak | Weak (kited) | Even | **Strong** |
| Arc Turret | Strong | Strong | Good | Good | Weak | — |

Reading it: Troopers screen against raiders; Lancers delete mechs but raiders run past them; Raiders punish an undefended economy; Bastions crack a turtled base but need a screen. No single unit wins alone.

## 5. Economy and production

- Single resource: **crystals**, harvested by workers from crystal nodes, deposited at the Command Spire. Workers auto-harvest and return without babysitting; idle-worker button catches stragglers.
- **Supply**: units consume supply; Supply Pylons raise the cap; training blocks at cap with a clear alert.
- Every building/unit has a crystal cost and build/train time; buttons disable when unaffordable or supply-blocked; production queues show progress and can be read at a glance.

## 6. Enemy AI behavior

- The enemy runs a mirrored base: command center, workers, production buildings, turrets.
- Its economy is an **abstraction** (income/production rates) rather than full per-worker simulation — same pressure curve, far cheaper to run on a phone.
- **Escalating attack waves**: timed waves grow in size and composition; late waves add stronger units (heavier tiers) so turtling forever fails.
- **Base defense**: enemy units/turrets engage attackers near its base; it does not sit idle while being sieged.
- **Difficulty** (Easy / Normal / Hard) scales AI economy rate and wave timing/size. Same systems, different pressure.

## 7. Match flow

Title screen (difficulty select) → how-to → match with stated objective (destroy the enemy Command Spire; defend yours) → alerts during play (under attack, supply blocked, wave incoming where applicable) → victory/defeat screen with stats (time, units trained/lost, crystals harvested) → restart.

## 8. Known limits (v1)

- No fog of war — full map visibility; scouting is not a system yet.
- One playable faction; enemy uses a mirrored roster.
- No campaign, no multiplayer, no save/resume mid-match.
- Enemy economy is abstracted, so raiding its workers hurts less literally than raiding the player's.
- Selection is tap + select-all helpers; no drag-box, no control groups.
- Single map, fixed layout; no map editor or procedural generation.
- Audio is synthesized Web Audio only; no music track.
- Pathing is steering + unit separation, not full pathfinding around building mazes.

## 9. Next milestones

1. **Fog of war** + scouting value (vision ranges per unit/building).
2. **Second faction** with a distinct roster and economy twist.
3. **Control groups / drag-box selection** tuned for touch, if playtesting wants finer control.
4. **More maps** and starting-position variety; then a simple map picker.
5. **Campaign-lite**: a short chain of objective-based missions (defend, escort, timed siege) reusing the same systems.
6. **Real enemy worker simulation** so harassment fully matters, if performance allows.
7. **Multiplayer** (last — largest scope: netcode, sync, matchmaking) only after single-player is proven fun.
8. Polish pass: music, more death/hit effects, balance tuning from playtest timings.

---

## v2 update (2026-12-19): fog of war + second faction

Mike playtested v1 ("Very good game") and chose fog of war + a second faction.
v1 is preserved at `starfall-command-v1.html`; core feel, portrait phone-fit,
controls, and balance were kept.

### Fog of war

- Three states on a 40px grid (40×40 cells), visibility recomputed every
  0.25s, never per-pixel: **unexplored** = black, **explored** = dimmed
  memory (terrain, crystal fields, and enemy building silhouettes remain
  visible but darkened), **visible** = full color.
- Vision radius per type: workers ~150, light infantry ~195–200,
  heavy ~235–240, fast raider/runner ~305–320 (the scout role),
  siege ~225–230; buildings 185–330 (stronghold largest, turrets ~260).
  Unfinished buildings see at 55% radius.
- Enemy units render only when currently visible; enemy buildings render
  when explored (dim memory) but show HP/queue only when visible.
  Hidden enemies cannot be tap-targeted, and player units/turrets do not
  auto-acquire targets in fog. Minimap respects fog the same way.
- Alerts (wave incoming, base under attack, supply blocked) still fire
  even when the attackers are unseen. The HUD shows the enemy stronghold
  as unscouted / scouted / live HP% once visible.

### Factions

Chosen on the title screen; the AI plays the other faction with its own
names, colors, silhouettes, production, defenders, waves, and rebuilds.
Engine roles are shared (worker / light / heavy / fast / siege;
stronghold / supply / infantry / heavy / turret) via faction tables.

| Role | Aegis Compact (blue, tough/ranged) | Thornkin (green, cheap/fast swarm, regen 2.2 hp/s) |
|---|---|---|
| Worker | Worker ◆50 | Harvester ◆45 |
| Light | Trooper ◆75, ranged 132 | Skitter ◆45, melee swarm, fast |
| Heavy anti-armor | Lancer ◆125, range 196 | Spitter ◆105, range 208 |
| Fast scout | Dart Raider ◆100, vision 305 | Thorn Runner ◆85, vision 320 |
| Siege | Bastion Mech ◆250, HP 430 | Thorn Brute ◆220, HP 385, regrows |
| Stronghold | Command Spire HP 1250 | Heartroot HP 1320 |
| Supply | Supply Pylon ◆100 | Brood Nest ◆85 |
| Infantry bldg | Barracks ◆150 | Spawn Pit ◆130 |
| Heavy bldg | War Foundry ◆200 | War Hollow ◆175 |
| Turret | Arc Turret ◆125 | Spine Turret ◆110 |

Counters unchanged by role: light ▸ fast, heavy ▸ armored, siege ▸
buildings. Thornkin player starts with ◆350 (swarm head-start) vs Aegis
◆275. Balance was tuned in headless sims: a passive fixed-ratio defense
on Normal reaches wave 4 in both matchups and usually survives it
(Aegis more consistently; Thornkin needs numbers and repositioning —
melee swarm into ranged fire is its honest weakness).

### Revised limits / milestones

- Fog is player-side only; the AI still knows where your base is
  (waves path to it). Scouting matters for you, not for it.
- Still not claimed: campaign, multiplayer, control groups/drag-box,
  more maps, save/resume. Next milestones unchanged from §9 items 3–8.
- v2 real-phone playtest pending: fog readability and Thornkin tap feel
  under pressure need Mike's hands.

### Debug pass 2026-12-19 (systematic, post-Arcade)

Real-browser probe (Chromium, 412×915 portrait + 360×740 + landscape)
with actual tap/drag pointer events, plus headless logic sims both
factions. Three reproduced bugs fixed, minimal changes:

1. **Rally-trained workers idled forever at the rally point.**
   Root cause: production set `autoHarvest=true`, then the rally
   `orderMove` cleared it. Fix: apply rally first, then auto-harvest;
   worker harvests on arrival.
2. **Objective line truncated on phone** ("Scout the fog · r…").
   Objective + wave text exceeded 412px. Fix: shorter objective/wave
   text and the objective row wraps instead of ellipsizing.
3. **Pause stats counted dead army units.** Fix: `!u.dead` filter.

Verified after fixes: tap select/move/attack (visible enemy), hidden
enemy not tap-targetable in fog, drag-pan, minimap jump, placement
valid/invalid/cancel + construction/queue refunds, train, supply-block
and insufficient-crystal alerts, double-tap same-type, All Army,
pause/resume/restart/play-again/quit (faction+difficulty preserved),
difficulty wave timers, AI barracks rebuild, fog reveal, victory/defeat
both factions, no console/page errors, no overflow, buttons ≥44px.
Observed, not changed: a fully idle player loses to wave 1 at ~155–170s
on Normal in both factions — build during the 125s before wave 1.
