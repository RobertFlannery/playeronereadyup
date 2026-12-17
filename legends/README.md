# Math Legends — 3D Fantasy Lane Battle (Milestone 1 & 2)

An original, kid-friendly 3D fantasy lane-battle math game for ages 8–12, playable on PC, tablet, and phone.

## Run Locally
1. Extract the ZIP.
2. **Recommended:** Serve the folder with any static web server:
   ```bash
   python3 -m http.server 8080
   ```
   Then open `http://localhost:8080/` in Chrome, Safari, Edge, or Firefox.
3. **Quick open:** You can also double-click `index.html` directly (built-in packs work offline via `packs-data.js`).

## Controls
- **PC:** `WASD` or Arrow keys to move, `Space` for Basic Attack, `E` for Math Spell, `P` or `Esc` to Pause.
- **Tablet & Phone:** Virtual on-screen joystick (left) + Attack and Math Spell buttons (right).

## Math Curriculum Packs
- `packs/ian-4th-grade-division.json` — 4th-grade long division (3–4 digit ÷ 1 digit, exact & with remainders) and multi-step multiplication-then-division word problems (including the exact 26 kids / 3 pencils / 8 per pack problem).
- `packs/math-questions.json` — Preserved original Alpha 1 sample questions.
- **Custom Import:** Click **Load Custom JSON Pack** on Champion Select or during a match to plug in any JSON array matching the Math Legends Data Contract (`question`, `answers`, `correct`, plus optional `skill`, `difficulty`, `hint`, `explanation`).

## Dependencies
- **Three.js v0.170.0** — Pre-bundled into `engine3d.js` via `esbuild` (no CDN or internet connection required at runtime, with automatic 2D Canvas fallback if WebGL is unavailable).
- **Automated Tests:** Run `node --test tests/math-legends.test.mjs` (Node.js 18+).

## Deployment
Upload the folder contents to any static host (GitHub Pages, Netlify, Cloudflare Pages, etc.). No backend or API keys are required for single-player mode.
