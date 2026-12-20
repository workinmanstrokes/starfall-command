# Starfall Command

A mobile-first sci-fi real-time strategy game in one self-contained HTML file. Portrait, phone-fit, no zooming. All names, factions, units, art, and audio are original.

Play live on the Arcade: https://workinmanstrokes.github.io/test-builds/starfall-command/

## What's in it

- Two playable factions: Aegis Compact vs Thornkin (the AI plays the other side)
- Fog of war: unexplored / explored / visible, with minimap fog and hidden enemies
- Workers auto-harvest crystals, Supply Pylons raise your cap
- Barracks and War Foundry production with unit counters, Arc Turrets for defense
- Enemy AI with its own base and escalating waves; win by razing their Command Spire
- Easy / Normal / Hard, pause, 1x/2x speed, alerts, victory/defeat stats, sound with mute

## How to play

Workers harvest on their own. Train more from your Command Spire, build pylons before supply caps you, tap a Worker to place buildings, counter each wave, then push with a mixed army. Drag the map or tap the minimap to pan, tap units to select, tap ground to move, tap an enemy to attack.

## Files

- `index.html` — the whole game, single file
- `DESIGN.md` — design notes

## CrazyGames build

`node tools/build-crazygames.mjs` writes `out/starfall-command-crazygames.zip` (index.html at the root, no service worker or manifest) for upload at developer.crazygames.com.
`portal.js` talks to the CrazyGames SDK v3 only in that build (or with `?portal=crazygames`); everywhere else it does nothing and the game shows no ads.
The only ad is opt-in: "+150 ◆ (ad)" in the top bar gives 150 crystals once per match, with the match frozen while the ad plays. If the SDK is blocked the offer never appears.

Test: `PW_PATH=<path to playwright-core> CHROME=<path to Chrome or Edge> node tests/portal-check.cjs` (stubbed SDK: no SDK, ad finishes, ad errors).
