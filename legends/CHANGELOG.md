# Changelog — Math Legends

## New champion and arena models from the Dec 17 delivery
- Added the delivery's code-built models: nova-model.js (Nova), champions-v2.js (Cipher, Rumble, Quill, Blaze, Frost), world-models.js (arena, towers, nexus bases, minions, Emerald Golem), and the delivery's patched engine3d.js hooks. The three model scripts load before engine3d.js.
- nova-animations.js is included for reference (used by the delivery's Nova.glb export tool); the game does not load it.
- Question packs and gameplay unchanged: Ian's 4th-Grade Pack (100), Sean's Module 5 Pack (100), Alpha 1 sample (4). The delivery's math-before-every-attack change was not included.

## Milestone 1 + Milestone 2 Foundation (Dec 17, 2026)
### Gameplay & Stability (Milestone 1)
- Fixed the `" suis"` typo in Alpha 1's inline `6 × 7` question (now matches `math-questions.json` with `"40"`).
- Rebuilt keyboard and touch movement with pointer capture + `blur`/`visibilitychange` clearing so input never gets stuck.
- Added solid tower collision, passive mana & fountain health regeneration, periodic Melee/Caster/Siege minion waves, rival champion AI (with retreat & respawn), classic MOBA tower aggro (minions before champions), neutral **Emerald Golem** jungle objective (+30% damage buff), match timer, Pause/Resume, Victory & Defeat screens with missed-question review, and Restart.
- Upgraded JSON question pack importer with detailed validation errors and a built-in pack switcher.
- Added Settings modal (Web Audio procedural SFX, Explanations toggle, Large Text, Reduced Motion, Difficulty) and local progress saving (Level, XP, Coins, Wins, Accuracy).

### Visuals & Official Art Integration (Milestone 2 Foundation)
- Upgraded from flat 2D circles to a real-time **Three.js 3D Emerald Forest Arena** (isometric/three-quarter camera, sandstone lane, Crystal Falls river bridge, Summation Arch landmark, fantasy trees, crystals, Blue/Red crystal towers, Blue/Red Nexus bases, Emerald Golem alcove, and live top-right tactical minimap) with automatic 2D Canvas fallback.
- Added **Champion Selection** for all 6 founding champions (**Nova, Cipher, Rumble, Quill, Blaze, Frost**) with official cropped portraits, full-art splash viewer, 3D rotating turntable (`3D View / Front / Side / Back / Official Art`), all 4 official ability names per champion, and distinct 3D articulated models + color-matched spell effects.
- Modeled the HUD portrait box and Math Challenge modal (featuring Quill) on the Official UI & Spell-Effects Concept Sheet.

### Math Content
- Added `packs/ian-4th-grade-division.json` with 4th-grade long division (with and without remainders) and multi-step multiplication-then-division word problems, including the exact pencil problem (26 × 3 = 78; 78 ÷ 8 = 9 R 6 → 10 packs).
