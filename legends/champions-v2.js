/* Math Legends - Cipher, Rumble, Quill, Blaze, Frost (v2 models)
 * Code-built Three.js models matched to the champion art sheets. Same rig contract as Nova:
 *   userData = { body, leftLeg, rightLeg, leftArm, rightArm, weapon, head, tick }
 * Pivots: legs at hips (+-.2, .84), arms at shoulders (+-.5, 1.48), weapon inside the right arm.
 * window.buildChampionV2(id, T, cfg, enemy, helpers) -> Group or null.
 */
(function () {
  "use strict";
  const PI = Math.PI;

  function K(T) {
    const std = (color, rough, metal, emissive, ei, extra) =>
      new T.Std(Object.assign({ color, roughness: rough == null ? 0.6 : rough, metalness: metal || 0, emissive: emissive || 0, emissiveIntensity: ei || 0 }, extra || {}));
    const add = (parent, geo, mat, o) => {
      const m = new T.Mesh(geo, mat);
      if (o) {
        if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
        if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
        if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
        if (o.n) m.name = o.n;
      }
      parent.add(m); return m;
    };
    const grp = (name, parent, x, y, z) => { const g = new T.Group(); g.name = name; g.position.set(x || 0, y || 0, z || 0); if (parent) parent.add(g); return g; };
    const aim = (m, dx, dy, dz) => m.quaternion.setFromUnitVectors(new T.V3(0, 1, 0), new T.V3(dx, dy, dz).normalize());
    const tex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGB; return t; };
    const face = (draw) => std(0xffffff, 0.58, 0, 0, 0, { map: tex(512, 256, draw) });
    // curved face patch hugging the front of a head sphere of radius r
    const facePatch = (parent, mat, r, w, h, y, z) => {
      const g = new T.Sphere(r, 20, 12, PI / 2 - w, w * 2, PI / 2 - h, h * 2);
      const m = add(parent, g, mat, { n: "Face", p: [0, y || 0, z || 0] }); m.renderOrder = 2; return m;
    };
    return { std, add, grp, aim, tex, face, facePatch };
  }
  function eye(x, cx, cy, iris1, iris2, w, h, lid) {
    x.fillStyle = "#fff"; x.beginPath(); x.ellipse(cx, cy, w, h, 0, 0, PI * 2); x.fill();
    const g = x.createRadialGradient(cx, cy - 3, 2, cx, cy + 2, h);
    g.addColorStop(0, iris1); g.addColorStop(1, iris2);
    x.fillStyle = g; x.beginPath(); x.ellipse(cx + 1, cy + 2, w * 0.72, h * 0.85, 0, 0, PI * 2); x.fill();
    x.fillStyle = "#0a1224"; x.beginPath(); x.ellipse(cx + 1, cy + 3, w * 0.38, h * 0.48, 0, 0, PI * 2); x.fill();
    x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 4, cy - 4, 4.5, 0, PI * 2); x.fill(); x.beginPath(); x.arc(cx + 5, cy + 7, 2.2, 0, PI * 2); x.fill();
    x.strokeStyle = lid || "#1a1212"; x.lineWidth = 6; x.lineCap = "round";
    x.beginPath(); x.moveTo(cx - w - 2, cy - 4); x.quadraticCurveTo(cx, cy - h - 10, cx + w + 2, cy - 5); x.stroke();
  }

  /* ---------- shared humanoid limbs ---------- */
  function leg(k, parent, name, s, mats, o) {
    const L = k.grp(name, parent, s * 0.2, 0.84, 0);
    k.add(L, new k.T.Cyl(0.13, 0.11, 0.5, 10), mats.pants, { p: [0, -0.26, 0] });
    k.add(L, new k.T.Cyl(0.12, 0.1, 0.4, 10), mats.pants, { p: [0, -0.62, 0] });
    k.add(L, new k.T.Cyl(0.15, 0.13, 0.34, 10), mats.boot, { p: [0, -0.62, 0] });
    k.add(L, new k.T.Box(0.2, 0.12, 0.34), mats.boot, { p: [0, -0.77, 0.05] });
    if (o && o.knee) k.add(L, new k.T.Oct(0.1, 0), o.knee, { p: [0, -0.43, 0.12], s: [1, 1.2, 0.6] });
    if (o && o.cuff) k.add(L, new k.T.Torus(0.15, 0.035, 6, 14), o.cuff, { p: [0, -0.46, 0], r: [PI / 2, 0, 0] });
    return L;
  }
  function arm(k, parent, name, s, mats, o) {
    const A = k.grp(name, parent, s * 0.5, 1.48, 0);
    k.add(A, new k.T.Sphere(0.14, 10, 8), mats.shoulder || mats.sleeve, { p: [0, 0, 0] });
    k.add(A, new k.T.Cyl(0.1, 0.085, 0.42, 9), mats.sleeve, { p: [0, -0.24, 0] });
    k.add(A, new k.T.Cyl(0.095, 0.085, 0.36, 9), mats.sleeve, { p: [0, -0.58, 0] });
    if (mats.glove) k.add(A, new k.T.Cyl(0.105, 0.095, 0.2, 9), mats.glove, { p: [0, -0.7, 0] });
    k.add(A, new k.T.Sphere(0.1, 10, 8), mats.hand, { p: [0, -0.86, 0.02] });
    return A;
  }
  function rig(T, name, helpers, ringColor, ringR) {
    const root = new T.Group(); root.name = name;
    if (helpers && helpers.ring) helpers.ring(root, ringColor, ringR);
    return root;
  }
  const SMALLCAPE = (k, parent, mat, w, h, y, z) => {
    const g = k.grp("Cape", parent, 0, y, z);
    const m = k.add(g, new k.T.Plane(w, h, 6, 8), mat, { p: [0, -h / 2, 0] });
    const pa = m.geometry.attributes.position;
    for (let i = 0; i < pa.count; i++) { const v = (pa.getY(i) + h / 2) / h; pa.setZ(i, -v * 0.18 + Math.sin(pa.getX(i) * 4) * 0.03 * (1 - v)); }
    m.geometry.computeVertexNormals();
    return g;
  };

  /* =============================== CIPHER =============================== */
  function cipher(T, cfg, enemy, helpers) {
    const k = K(T); k.T = T; const { std, add, grp, aim } = k;
    const purple = 0x6a35c8, purpleD = 0x3c1c78, purpleL = 0xb06bff, gold = 0xf5b81c, silver = 0xc9cdd8, skin = 0xf6c8a6, hair = 0x9a4cf0;
    const tx = k.tex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#7a3fe0"); g.addColorStop(1, "#3b1a7a"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(245,184,28,0.7)"; x.lineWidth = 4; for (let i = 0; i < 4; i++) { x.beginPath(); x.arc(64 + i * 40, 90 + (i % 2) * 40, 22, 0, PI * 2); x.stroke(); } x.strokeRect(6, 6, w - 12, h - 12); });
    const M = {
      robe: std(0xffffff, 0.55, 0.1, 0x25104a, 0.5, { map: tx }), robeF: std(purple, 0.55, 0.1, 0x25104a, 0.45, { side: 2 }), dark: std(purpleD, 0.6, 0.1, 0x140a30, 0.4),
      gold: std(gold, 0.3, 0.45, 0x5a3c00, 0.7), silver: std(silver, 0.35, 0.4, 0x303846, 0.5), skin: std(skin, 0.6, 0.02), hair: std(hair, 0.5, 0.06, 0x3a1470, 0.35),
      gem: std(purpleL, 0.1, 0.2, purpleL, 1.4), blue: std(0x59d4ff, 0.1, 0.2, 0x59d4ff, 1.3), boot: std(0x2b1a55, 0.5, 0.2, 0x140a30, 0.35),
      face: k.face((x) => {
        x.fillStyle = "#f6c8a6"; x.fillRect(0, 0, 512, 256); x.fillStyle = "rgba(235,128,140,0.3)"; [-58, 58].forEach((d) => { x.beginPath(); x.ellipse(256 + d, 170, 22, 11, 0, 0, PI * 2); x.fill(); });
        eye(x, 180, 150, "#e6a0ff", "#6a1fc4", 40, 42, "#2a1030"); eye(x, 332, 150, "#e6a0ff", "#6a1fc4", 40, 42, "#2a1030");
        x.strokeStyle = "#5a2a8a"; x.lineWidth = 6; x.lineCap = "round"; x.beginPath(); x.moveTo(145, 96); x.quadraticCurveTo(185, 80, 220, 96); x.stroke(); x.beginPath(); x.moveTo(292, 96); x.quadraticCurveTo(327, 80, 367, 96); x.stroke();
        x.strokeStyle = "rgba(145,86,62,0.6)"; x.lineWidth = 3; x.beginPath(); x.moveTo(256, 160); x.lineTo(253, 170); x.lineTo(261, 171); x.stroke();
        x.strokeStyle = "#9a3a5a"; x.lineWidth = 4.5; x.beginPath(); x.moveTo(238, 186); x.quadraticCurveTo(256, 198, 276, 186); x.stroke();
      })
    };
    const root = rig(T, "Cipher", helpers, enemy ? 0xed634b : cfg.colors.glow, 0.92);
    const body = grp("Body", root, 0, 0, 0);
    const hips = add(body, new T.Cyl(0.3, 0.33, 0.3, 12), M.dark, { n: "Hips", p: [0, 0.98, 0] });
    const torso = grp("Torso", body, 0, 1.1, 0);
    add(torso, new T.Cyl(0.3, 0.26, 0.55, 12), M.robe, { p: [0, 0.18, 0], s: [1.05, 1, 0.82] });
    add(torso, new T.Cyl(0.34, 0.31, 0.1, 12), M.gold, { p: [0, -0.02, 0], s: [1, 1, 0.9] });
    add(torso, new T.Oct(0.1, 0), M.blue, { p: [0, -0.02, 0.26], s: [1, 1.3, 0.5] });
    add(torso, new T.Sphere(0.27, 12, 10), M.robe, { p: [0, 0.42, 0.02], s: [1.1, 0.7, 0.85] });
    add(torso, new T.Torus(0.17, 0.03, 6, 16), M.gold, { p: [0, 0.6, 0.02], r: [PI / 2, 0, 0] });
    // skirt panels (long robe front/back/sides with gold trim)
    const skirt = grp("Skirt", body, 0, 0.98, 0);
    add(skirt, new T.Cone(0.62, 1.0, 16, 1, true), M.robeF, { p: [0, -0.28, 0], s: [1, 1, 0.9] });
    add(skirt, new T.Torus(0.6, 0.03, 6, 24), M.gold, { p: [0, -0.78, 0], r: [PI / 2, 0, 0], s: [1, 0.9, 1] });
    add(skirt, new T.Box(0.2, 0.62, 0.03), M.dark, { p: [0, -0.3, 0.5] });
    add(skirt, new T.Oct(0.09, 0), M.gem, { p: [0, -0.15, 0.53], s: [1, 1.5, 0.4] });
    // shoulder pieces
    [-1, 1].forEach((s) => { const p = add(torso, new T.Sphere(0.2, 12, 10), M.silver, { p: [s * 0.4, 0.5, 0], s: [1.1, 0.7, 1] }); add(torso, new T.Torus(0.17, 0.03, 6, 14), M.gold, { p: [s * 0.4, 0.46, 0], r: [PI / 2, 0, 0] }); });
    const mats = { pants: M.dark, boot: M.boot, sleeve: M.robe, glove: M.gold, hand: M.skin, shoulder: M.silver };
    const legL = leg(k, body, "Leg_L", -1, mats, { knee: M.silver }), legR = leg(k, body, "Leg_R", 1, mats, { knee: M.silver });
    const armL = arm(k, body, "Arm_L", -1, mats), armR = arm(k, body, "Arm_R", 1, mats);
    // flared sleeves
    [armL, armR].forEach((a) => add(a, new T.Cone(0.15, 0.2, 10), M.robeF, { p: [0, -0.7, 0], r: [PI, 0, 0] }));
    // head, hair, ears, earrings
    const head = grp("Head", body, 0, 1.96, 0); head.scale.setScalar(1.3);
    add(head, new T.Sphere(0.28, 18, 14), M.skin, { p: [0, 0, 0], s: [1, 1.05, 1] });
    k.facePatch(head, M.face, 0.288, 0.74, 0.4, 0.0, 0);
    const hairG = grp("Hair", head, 0, 0, 0);
    add(hairG, new T.Sphere(0.31, 16, 12), M.hair, { p: [0, 0.07, -0.05], s: [1.06, 1.0, 1.05] });
    for (let i = 0; i < 9; i++) { const sx = (i - 4) * 0.075; const c = add(hairG, new T.Cone(0.07, 0.75 + (i % 3) * 0.12, 7), M.hair, { p: [sx * 1.5, -0.38, -0.25 + Math.abs(sx) * 0.1] }); c.rotation.x = PI + 0.08; c.rotation.z = sx * 0.45; }
    [-1, 1].forEach((s) => { add(hairG, new T.Cone(0.09, 0.55, 7), M.hair, { p: [s * 0.3, -0.18, 0.08], r: [PI, 0, s * 0.18] }); add(head, new T.Oct(0.04, 0), M.gem, { p: [s * 0.3, -0.2, 0.05], s: [1, 1.7, 1] }); });
    add(hairG, new T.Cone(0.05, 0.15, 6), M.hair, { p: [0, 0.34, 0.15], r: [-0.8, 0, 0] });
    add(head, new T.Torus(0.28, 0.025, 6, 20), M.gold, { p: [0, 0.14, 0.02], r: [PI / 2 - 0.3, 0, 0] });
    // arcane staff
    const staff = grp("Weapon", armR, 0.06, -0.66, 0.24); staff.rotation.x = 0.34 * PI;
    add(staff, new T.Cyl(0.03, 0.03, 2.1, 8), std(0x4a2a85, 0.5, 0.2, 0x1a0a40, 0.35), { p: [0, 0.55, 0] });
    for (let i = 0; i < 4; i++) add(staff, new T.Torus(0.036, 0.012, 6, 10), M.silver, { p: [0, -0.2 + i * 0.1, 0], r: [PI / 2, 0, 0] });
    add(staff, new T.Oct(0.1, 0), M.gem, { p: [0, -0.5, 0], s: [0.7, 1.6, 0.7] });
    const head2 = grp("StaffHead", staff, 0, 1.78, 0);
    add(head2, new T.Torus(0.3, 0.05, 8, 28), M.silver, { r: [0, 0, 0] });
    add(head2, new T.Torus(0.36, 0.02, 6, 28), M.gold, {});
    const orb = add(head2, new T.Sphere(0.24, 16, 12), M.gem, { n: "Orb", p: [0, 0, 0] });
    add(head2, new T.Torus(0.18, 0.025, 6, 20), std(0xd9b8ff, 0.1, 0.1, 0xd9b8ff, 1.2), { r: [0, 0, 0.6] });
    [-1, 1].forEach((s) => { add(head2, new T.Cone(0.1, 0.42, 4), M.silver, { p: [s * 0.36, 0.2, 0], r: [0, 0, -s * 0.7] }); add(head2, new T.Oct(0.07, 0), M.silver, { p: [0, 0.4 * s + 0.05, 0], s: [0.8, 1.4, 0.8] }); });
    // floating math runes (pi + numbers) orbit
    const runeG = grp("Runes", root, 0, 2.7, 0);
    const rtex = (ch) => k.tex(128, 128, (x, w, h) => { x.fillStyle = "rgba(60,20,120,0.55)"; x.fillRect(0, 0, w, h); x.fillStyle = "#f0ddff"; x.font = "bold 84px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ch, w / 2, h / 2 + 4); });
    const runes = ["\u03C0", "8", "5", "2"].map((ch, i) => { const m = add(runeG, new T.Oct(0.2, 0), new T.Std({ map: rtex(ch), emissive: 0x7a3fe0, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.1 }), { s: [1, 1.3, 0.4] }); m.userData.a = i / 4 * PI * 2; return m; });
    root.userData = {
      body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon: staff, head,
      tick: function (time) {
        runes.forEach((m) => { const a = m.userData.a + time * 0.8; m.position.set(Math.cos(a) * 0.75, Math.sin(time * 1.6 + m.userData.a) * 0.12, Math.sin(a) * 0.75); m.rotation.y = a; });
        hairG.rotation.x = Math.sin(time * 2.2) * 0.03; orb.scale.setScalar(1 + Math.sin(time * 3) * 0.05);
      }
    };
    return root;
  }

  /* =============================== RUMBLE =============================== */
  function rumble(T, cfg, enemy, helpers) {
    const k = K(T); k.T = T; const { std, add, grp } = k;
    const R = (() => { let s = 77; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
    const M = { r1: std(0x8c9096, 0.92, 0.04), r2: std(0x70757c, 0.92, 0.04), r3: std(0xa7aaae, 0.9, 0.04), dark: std(0x4a4f56, 0.95), moss: std(0x5d8a3a, 0.9), em: std(0x4cff7a, 0.1, 0.2, 0x25d155, 1.7), gold: std(0xe0a030, 0.3, 0.5, 0x5a3c00, 0.5), white: std(0xdff6ff, 0.1, 0.1, 0xaff0ff, 0.7) };
    const rocks = [M.r1, M.r2, M.r3];
    const root = rig(T, "Rumble", helpers, enemy ? 0xed634b : cfg.colors.glow, 1.18);
    const body = grp("Body", root, 0, 0, 0);
    const chunk = (parent, p, r, s, i) => add(parent, new T.Dodeca(r, 0), rocks[i % 3], { p, s, r: [R() * 3, R() * 3, R() * 3] });
    const torso = grp("Torso", body, 0, 1.1, 0);
    chunk(torso, [0, 0.4, 0], 0.55, [1.45, 1.05, 1.0], 0); chunk(torso, [0, 0.05, 0.05], 0.45, [1.4, 0.9, 0.95], 1);
    chunk(torso, [0.3, 0.5, 0.35], 0.3, [1, 0.8, 0.8], 2); chunk(torso, [-0.3, 0.5, 0.35], 0.3, [1, 0.8, 0.8], 2);
    add(torso, new T.Oct(0.2, 0), M.em, { p: [0, 0.38, 0.5], s: [0.9, 1.6, 0.45] });
    add(torso, new T.Oct(0.11, 0), M.em, { p: [0.28, 0.2, 0.48], s: [0.8, 1.5, 0.4], r: [0, 0, 0.5] }); add(torso, new T.Oct(0.11, 0), M.em, { p: [-0.28, 0.2, 0.48], s: [0.8, 1.5, 0.4], r: [0, 0, -0.5] });
    for (let i = 0; i < 5; i++) add(torso, new T.Oct(0.14, 0), M.em, { p: [(i - 2) * 0.22, 0.72, -0.25], s: [0.7, 1.7, 0.7] });
    for (let i = 0; i < 6; i++) add(torso, new T.Dodeca(0.1, 0), M.moss, { p: [(R() - 0.5) * 0.9, 0.6 + R() * 0.3, (R() - 0.5) * 0.6], s: [1.2, 0.5, 1.2] });
    // belt
    add(body, new T.Cyl(0.42, 0.44, 0.16, 10), std(0x6a4a2a, 0.7, 0.1), { p: [0, 1.05, 0], s: [1.15, 1, 0.9] });
    add(body, new T.Cyl(0.11, 0.11, 0.05, 6), M.gold, { p: [0, 1.05, 0.44], r: [PI / 2, 0, 0], s: [1.2, 1, 1] }); add(body, new T.Oct(0.07, 0), M.white, { p: [0, 1.05, 0.47], s: [0.8, 1.2, 0.3] });
    add(body, new T.Dodeca(0.4, 0), M.r2, { p: [0, 0.95, 0], s: [1.1, 0.75, 0.9] });
    const mkLeg = (s, name) => {
      const L = grp(name, body, s * 0.24, 0.84, 0);
      chunk(L, [0, -0.2, 0], 0.3, [1.1, 1.3, 1.1], 1); chunk(L, [0, -0.52, 0.02], 0.26, [1.1, 1.0, 1.1], 0); chunk(L, [0, -0.72, 0.1], 0.3, [1.2, 0.75, 1.5], 2);
      add(L, new T.Oct(0.07, 0), M.em, { p: [0.0, -0.3, 0.24], s: [0.6, 1.5, 0.5] });
      return L;
    };
    const legL = mkLeg(-1, "Leg_L"), legR = mkLeg(1, "Leg_R");
    const mkArm = (s, name) => {
      const A = grp(name, body, s * 0.7, 1.5, 0);
      chunk(A, [0, 0.02, 0], 0.4, [1.25, 1.0, 1.1], 2); chunk(A, [s * 0.04, 0.22, 0], 0.2, [1, 1.2, 1], 0);
      add(A, new T.Oct(0.1, 0), M.em, { p: [s * 0.2, 0.0, 0.25], s: [0.7, 1.6, 0.5] });
      chunk(A, [s * 0.02, -0.42, 0], 0.27, [1.1, 1.4, 1.1], 1); chunk(A, [0, -0.72, 0.02], 0.3, [1.1, 1.0, 1.1], 0);
      const fist = grp("Fist", A, 0, -1.0, 0.06);
      chunk(fist, [0, 0, 0], 0.38, [1.15, 1.0, 1.1], 2); for (let i = 0; i < 4; i++) chunk(fist, [(i - 1.5) * 0.17, -0.12, 0.28], 0.1, [1, 1, 1], i);
      add(fist, new T.Oct(0.12, 0), M.em, { p: [s * 0.2, 0.15, 0.2], s: [0.7, 1.4, 0.6] });
      return A;
    };
    const armL = mkArm(-1, "Arm_L"), armR = mkArm(1, "Arm_R");
    const head = grp("Head", body, 0, 1.95, 0.05);
    chunk(head, [0, 0, 0], 0.34, [1.15, 0.95, 1.05], 2); chunk(head, [0, -0.2, 0.12], 0.2, [1.1, 0.7, 1], 1);
    [-1, 1].forEach((s) => { add(head, new T.Cone(0.1, 0.35, 5), M.r3, { p: [s * 0.2, 0.34, -0.05], r: [0, 0, -s * 0.35] }); add(head, new T.Sphere(0.06, 8, 8), M.em, { p: [s * 0.14, 0.02, 0.32], s: [1.4, 0.8, 0.5] }); });
    add(head, new T.Cone(0.13, 0.5, 5), M.r3, { p: [0, 0.42, 0] }); add(head, new T.Box(0.22, 0.04, 0.05), std(0x20262a, 0.8), { p: [0, -0.16, 0.34] });
    const weapon = grp("Weapon", armR.children[armR.children.length - 1], 0, 0, 0);
    root.userData = { body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon, head, tick: function (time) { M.em.emissiveIntensity = 1.5 + Math.sin(time * 2.4) * 0.3; } };
    return root;
  }

  /* =============================== QUILL =============================== */
  function quill(T, cfg, enemy, helpers) {
    const k = K(T); k.T = T; const { std, add, grp, aim } = k;
    const fur = 0xe8742a, cream = 0xfbe8d0, green = 0x2f8f3a, greenL = 0x7edc3f, leather = 0x7a4a28, dark = 0x3a2a1c, gold = 0xe2b24a;
    const M = { fur: std(fur, 0.75, 0, 0x3a1204, 0.25), cream: std(cream, 0.8), green: std(green, 0.7, 0.05, 0x0a3010, 0.3), greenL: std(greenL, 0.6, 0.05, 0x205a10, 0.3), leather: std(leather, 0.75, 0.05), dark: std(dark, 0.8), pants: std(0x4a4a2a, 0.8), gold: std(gold, 0.3, 0.5, 0x5a3c00, 0.6), glow: std(0x7dff3a, 0.1, 0.2, 0x5dff2a, 1.4), nose: std(0x1a1210, 0.4),
      face: k.face((x) => { x.fillStyle = "#e8742a"; x.fillRect(0, 0, 512, 256); x.fillStyle = "#fbe8d0"; x.beginPath(); x.ellipse(256, 195, 130, 70, 0, 0, PI * 2); x.fill(); x.beginPath(); x.ellipse(256, 150, 40, 25, 0, 0, PI * 2); x.fill(); eye(x, 165, 130, "#9aff80", "#1f9a2a", 42, 42, "#2a1208"); eye(x, 347, 130, "#9aff80", "#1f9a2a", 42, 42, "#2a1208"); x.strokeStyle = "#2a1208"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(170, 98); x.lineTo(235, 112); x.stroke(); x.beginPath(); x.moveTo(342, 98); x.lineTo(277, 112); x.stroke(); x.beginPath(); x.moveTo(256, 172); x.quadraticCurveTo(256, 190, 232, 196); x.moveTo(256, 172); x.quadraticCurveTo(256, 190, 290, 192); x.stroke(); }) };
    const root = rig(T, "Quill", helpers, enemy ? 0xed634b : cfg.colors.glow, 0.88);
    const body = grp("Body", root, 0, 0, 0);
    // slimmer, a bit shorter fox
    const torso = grp("Torso", body, 0, 1.1, 0);
    add(torso, new T.Cyl(0.27, 0.23, 0.5, 12), M.green, { p: [0, 0.2, 0], s: [1.05, 1, 0.85] });
    add(torso, new T.Sphere(0.25, 12, 10), M.cream, { p: [0, 0.18, 0.08], s: [0.9, 1.0, 0.7] });
    add(torso, new T.Cyl(0.3, 0.28, 0.1, 12), M.leather, { p: [0, -0.04, 0], s: [1, 1, 0.9] }); add(torso, new T.Box(0.12, 0.1, 0.05), M.gold, { p: [0, -0.04, 0.26] });
    add(torso, new T.Cone(0.3, 0.38, 10), M.green, { p: [0, -0.2, 0], r: [PI, 0, 0], s: [1, 1, 0.85] });
    const pouch = add(torso, new T.Box(0.2, 0.17, 0.1), M.leather, { p: [-0.28, -0.08, 0.15], r: [0, 0.4, 0] });
    // strap + quiver
    const strap = add(torso, new T.Box(0.07, 0.7, 0.03), M.leather, { p: [0, 0.25, 0.22], r: [0, 0, 0.7] });
    const quiver = grp("Quiver", torso, -0.15, 0.35, -0.3); quiver.rotation.z = 0.35;
    add(quiver, new T.Cyl(0.09, 0.08, 0.6, 8), M.leather, {});
    for (let i = 0; i < 5; i++) { add(quiver, new T.Cyl(0.012, 0.012, 0.28, 5), M.dark, { p: [(i - 2) * 0.035, 0.43, (i % 2) * 0.03] }); add(quiver, new T.Cone(0.04, 0.09, 4), M.cream, { p: [(i - 2) * 0.035, 0.6, (i % 2) * 0.03], s: [1, 1, 0.3] }); }
    // hood + cloak
    const hood = add(torso, new T.Sphere(0.3, 12, 10, 0, PI * 2, 0, PI * 0.55), M.green, { p: [0, 0.58, -0.08], s: [1.1, 0.8, 1.1] });
    const cloak = SMALLCAPE(k, torso, std(green, 0.7, 0.05, 0x0a3010, 0.3, { side: 2 }), 0.9, 1.15, 0.52, -0.22);
    add(cloak, new T.Plane(0.4, 0.4), std(greenL, 0.5, 0, 0x205a10, 0.4, { side: 2 }), { p: [0, -0.55, -0.02] });
    [-1, 1].forEach((s) => add(torso, new T.Sphere(0.1, 8, 8), M.gold, { p: [s * 0.3, 0.5, 0.1] }));
    // legs: digitigrade-ish with boots
    const mats = { pants: M.pants, boot: M.leather, sleeve: M.fur, glove: M.leather, hand: M.fur, shoulder: M.green };
    const legL = leg(k, body, "Leg_L", -1, mats, { knee: M.gold }), legR = leg(k, body, "Leg_R", 1, mats, { knee: M.gold });
    const armL = arm(k, body, "Arm_L", -1, mats), armR = arm(k, body, "Arm_R", 1, mats);
    [armL, armR].forEach((a) => add(a, new T.Sphere(0.115, 9, 8), M.fur, { p: [0, -0.88, 0.02] }));
    // fox head
    const head = grp("Head", body, 0, 1.96, 0.02); head.scale.setScalar(1.25);
    add(head, new T.Sphere(0.27, 16, 12), M.fur, { s: [1.12, 1.0, 1.0] });
    add(head, new T.Cone(0.2, 0.34, 4), M.fur, { p: [0, -0.1, 0.32], r: [PI / 2, 0, 0], s: [1.1, 1, 0.8] });
    add(head, new T.Sphere(0.045, 8, 8), M.nose, { p: [0, -0.07, 0.5] });
    k.facePatch(head, M.face, 0.285, 0.74, 0.42, 0.0, 0);
    [-1, 1].forEach((s) => { const e = add(head, new T.Cone(0.15, 0.5, 4), M.fur, { p: [s * 0.2, 0.36, -0.02], r: [-0.1, s * 0.25, -s * 0.2], s: [1, 1, 0.5] }); add(head, new T.Cone(0.08, 0.34, 4), M.cream, { p: [s * 0.2, 0.34, 0.03], r: [-0.1, s * 0.25, -s * 0.2], s: [1, 1, 0.3] }); add(head, new T.Sphere(0.12, 8, 8), M.cream, { p: [s * 0.22, -0.12, 0.18], s: [1, 0.8, 0.8] }); });
    add(head, new T.Sphere(0.12, 8, 8), M.green, { p: [0, 0.26, -0.15], s: [1.5, 0.6, 1] });
    // big fluffy tail
    const tail = grp("Tail", body, 0, 1.0, -0.3);
    add(tail, new T.Sphere(0.2, 12, 10), M.fur, { p: [0, 0.0, -0.1], s: [0.8, 1, 1] });
    const tl = add(tail, new T.Sphere(0.28, 14, 12), M.fur, { p: [0, -0.1, -0.5], s: [0.9, 0.95, 1.9], r: [0.4, 0, 0] });
    add(tail, new T.Sphere(0.2, 12, 10), M.cream, { p: [0, -0.28, -0.98], s: [0.9, 0.9, 1.2] });
    // bow
    const bow = grp("Weapon", armR, 0.06, -0.66, 0.24); bow.rotation.x = 0.34 * PI;
    const arc = new T.Curve([new T.V3(0, -0.8, 0.12), new T.V3(0, -0.4, -0.1), new T.V3(0, 0, -0.18), new T.V3(0, 0.4, -0.1), new T.V3(0, 0.8, 0.12)]);
    add(bow, new T.Tube(arc, 24, 0.03, 6, false), M.gold, {});
    add(bow, new T.Oct(0.06, 0), M.glow, { p: [0, 0, -0.18], s: [0.8, 1.6, 0.8] });
    add(bow, new T.Cyl(0.006, 0.006, 1.6, 4), std(0xcfffb0, 0.3, 0, 0x9aff6a, 0.9), { p: [0, 0, 0.12] });
    add(bow, new T.Cyl(0.012, 0.012, 0.8, 5), M.dark, { p: [0, 0.1, 0.12], r: [PI / 2, 0, 0] });
    [-1, 1].forEach((s) => add(bow, new T.Cone(0.05, 0.14, 4), M.gold, { p: [0, s * 0.85, 0.12], r: [0, 0, s > 0 ? 0 : PI] }));
    root.userData = { body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon: bow, head, tick: function (time, st, mv) { tail.rotation.x = Math.sin(time * 2.4) * 0.08 + (mv ? 0.2 : 0); tail.rotation.y = Math.sin(time * 1.9) * 0.18; cloak.rotation.x = (mv ? 0.2 : 0.04) + Math.sin(time * 2) * 0.03; } };
    return root;
  }

  /* =============================== BLAZE =============================== */
  function blaze(T, cfg, enemy, helpers) {
    const k = K(T); k.T = T; const { std, add, grp, aim } = k;
    const scaleTex = k.tex(256, 256, (x, w, h) => { x.fillStyle = "#d3222a"; x.fillRect(0, 0, w, h); for (let r = 0; r < 12; r++) for (let c = 0; c < 9; c++) { const px = c * 32 + (r % 2 ? 16 : 0), py = r * 22; const g = x.createRadialGradient(px, py, 2, px, py, 20); g.addColorStop(0, "#f04830"); g.addColorStop(1, "#a5161e"); x.fillStyle = g; x.beginPath(); x.arc(px, py, 17, 0, PI); x.fill(); x.strokeStyle = "rgba(90,10,10,0.6)"; x.lineWidth = 2; x.stroke(); } });
    const M = { scale: std(0xffffff, 0.45, 0.12, 0x5a0808, 0.4, { map: scaleTex }), red: std(0xd3222a, 0.45, 0.1, 0x5a0808, 0.4), belly: std(0xffe0a0, 0.6, 0, 0x6a4a10, 0.3), orange: std(0xff7a00, 0.4, 0.05, 0x8a2a00, 0.6), gold: std(0xffc54a, 0.3, 0.4, 0x6a4a00, 0.6), horn: std(0xffd36a, 0.35, 0.2, 0x5a3c00, 0.5), claw: std(0xffe9a8, 0.4, 0.1), brown: std(0x7a3a24, 0.7), flame: std(0xffa020, 0.2, 0, 0xff7a00, 1.8, { transparent: true, opacity: 0.9 }), flame2: std(0xffe070, 0.2, 0, 0xffd040, 1.8, { transparent: true, opacity: 0.9 }),
      wing: std(0xffffff, 0.5, 0, 0xff4a00, 0.5, { side: 2, map: k.tex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#ffb020"); g.addColorStop(1, "#e0401a"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(120,20,10,0.8)"; x.lineWidth = 5; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, h * 0.7); x.lineTo(w, i * h / 5); x.stroke(); } x.strokeStyle = "rgba(255,230,120,0.7)"; x.lineWidth = 2; for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, h * 0.7 + 4); x.lineTo(w, i * h / 5 + 4); x.stroke(); } }) }),
      face: k.face((x) => { x.fillStyle = "#d3222a"; x.fillRect(0, 0, 512, 256); const e = (cx) => { x.fillStyle = "#ffd54a"; x.beginPath(); x.ellipse(cx, 120, 30, 34, 0, 0, PI * 2); x.fill(); const g = x.createRadialGradient(cx, 118, 4, cx, 120, 30); g.addColorStop(0, "#ff9a1a"); g.addColorStop(1, "#ffd54a"); x.fillStyle = g; x.beginPath(); x.ellipse(cx, 122, 24, 30, 0, 0, PI * 2); x.fill(); x.fillStyle = "#200808"; x.beginPath(); x.ellipse(cx, 124, 8, 24, 0, 0, PI * 2); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.arc(cx - 7, 108, 7, 0, PI * 2); x.fill(); x.strokeStyle = "#5a0808"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(cx - 36, 96); x.quadraticCurveTo(cx, 80, cx + 36, 100); x.stroke(); }; e(160); e(352); x.fillStyle = "#a5161e"; x.beginPath(); x.ellipse(256, 195, 70, 40, 0, 0, PI * 2); x.fill(); x.fillStyle = "#3a0808"; x.beginPath(); x.ellipse(226, 180, 6, 8, 0, 0, PI * 2); x.ellipse(286, 180, 6, 8, 0, 0, PI * 2); x.fill(); }) };
    const root = rig(T, "Blaze", helpers, enemy ? 0xed634b : cfg.colors.glow, 1.15);
    const body = grp("Body", root, 0, 0, 0);
    // chunky upright dragon
    const torso = grp("Torso", body, 0, 1.1, 0);
    add(torso, new T.Sphere(0.45, 16, 12), M.scale, { p: [0, 0.2, -0.02], s: [1.0, 1.15, 0.85] });
    add(torso, new T.Sphere(0.38, 14, 12), M.belly, { p: [0, 0.18, 0.14], s: [0.85, 1.1, 0.55] });
    for (let i = 0; i < 6; i++) add(torso, new T.Box(0.5 - i * 0.015, 0.012, 0.06), M.gold, { p: [0, -0.05 + i * 0.1, 0.34 - Math.abs(i - 2.5) * 0.02] });
    for (let i = 0; i < 7; i++) add(torso, new T.Cone(0.06 - i * 0.003, 0.2, 5), M.gold, { p: [0, 0.65 - i * 0.14, -0.42 - (i < 3 ? 0 : i * 0.01)], r: [-0.5, 0, 0] });
    add(body, new T.Sphere(0.4, 14, 10), M.scale, { p: [0, 1.0, 0], s: [1.05, 0.7, 0.9] });
    // wings
    const wingShape = new T.Shape(); wingShape.moveTo(0, 0); wingShape.lineTo(0.9, 1.5); wingShape.lineTo(1.4, 0.9); wingShape.lineTo(1.9, 1.1); wingShape.lineTo(1.7, 0.3); wingShape.lineTo(2.1, 0.1); wingShape.lineTo(1.3, -0.35); wingShape.lineTo(0.9, -0.6); wingShape.lineTo(0.4, -0.35); wingShape.closePath();
    const wings = [-1, 1].map((s) => {
      const w = grp(s < 0 ? "Wing_L" : "Wing_R", torso, s * 0.3, 0.42, -0.35);
      const m = add(w, new T.Extrude(wingShape, { depth: 0.035, bevelEnabled: false }), M.wing, { s: [s * 0.62, 0.62, 1], r: [0, s * -0.55, 0] });
      add(w, new T.Cyl(0.03, 0.03, 1.1, 5), M.red, { p: [s * 0.5, 0.45, -0.18], r: [0, 0, -s * 1.0] });
      add(w, new T.Cyl(0.025, 0.025, 0.8, 5), M.red, { p: [s * 0.7, 0.15, -0.3], r: [0, 0, -s * 1.2] });
      add(w, new T.Cone(0.05, 0.18, 5), M.claw, { p: [s * 0.88, 0.62, -0.18], r: [0, 0, -s * 1.0] });
      return w;
    });
    // legs
    const mkLeg = (s, name) => { const L = grp(name, body, s * 0.22, 0.84, 0); add(L, new T.Sphere(0.2, 10, 8), M.scale, { p: [0, -0.08, 0], s: [1, 1.4, 1.1] }); add(L, new T.Cyl(0.14, 0.11, 0.42, 9), M.red, { p: [0, -0.5, 0] }); add(L, new T.Box(0.26, 0.12, 0.42), M.scale, { p: [0, -0.76, 0.1] }); for (let i = 0; i < 3; i++) add(L, new T.Cone(0.04, 0.16, 5), M.claw, { p: [(i - 1) * 0.08, -0.77, 0.34], r: [PI / 2, 0, 0] }); return L; };
    const legL = mkLeg(-1, "Leg_L"), legR = mkLeg(1, "Leg_R");
    const mkArm = (s, name) => { const A = grp(name, body, s * 0.5, 1.5, 0); add(A, new T.Sphere(0.15, 10, 8), M.scale, {}); add(A, new T.Cyl(0.11, 0.09, 0.78, 9), M.red, { p: [0, -0.4, 0] }); add(A, new T.Sphere(0.13, 10, 8), M.scale, { p: [0, -0.84, 0.02], s: [1, 0.9, 1.1] }); for (let i = 0; i < 3; i++) add(A, new T.Cone(0.03, 0.14, 5), M.claw, { p: [(i - 1) * 0.06, -0.92, 0.12], r: [PI / 2 + 0.2, 0, 0] }); return A; };
    const armL = mkArm(-1, "Arm_L"), armR = mkArm(1, "Arm_R");
    // head: snout, horns, frill, eyes via face texture
    const head = grp("Head", body, 0, 1.98, 0.04); head.scale.setScalar(1.15);
    add(head, new T.Sphere(0.3, 16, 12), M.scale, { s: [1.1, 1.0, 1.0] });
    add(head, new T.Box(0.34, 0.2, 0.3), M.red, { p: [0, -0.1, 0.3] }); add(head, new T.Cone(0.2, 0.18, 4), M.red, { p: [0, -0.08, 0.5], r: [PI / 2, PI / 4, 0], s: [1.2, 1, 0.8] });
    add(head, new T.Box(0.3, 0.07, 0.3), M.belly, { p: [0, -0.22, 0.3] });
    k.facePatch(head, M.face, 0.31, 0.74, 0.4, 0.03, 0);
    for (let i = 0; i < 6; i++) add(head, new T.Cone(0.03, 0.09, 4), M.claw, { p: [(i - 2.5) * 0.06, -0.2, 0.46], r: [PI, 0, 0] });
    [-1, 1].forEach((s) => { const h = add(head, new T.Cone(0.07, 0.56, 7), M.horn, { p: [s * 0.2, 0.36, -0.1], r: [-0.5, 0, -s * 0.5] }); add(head, new T.Cone(0.05, 0.28, 6), M.horn, { p: [s * 0.3, 0.12, -0.14], r: [-0.2, 0, -s * 1.2] }); add(head, new T.Cone(0.1, 0.3, 4), M.orange, { p: [s * 0.3, 0.0, -0.12], r: [0, 0, -s * 1.4], s: [1, 1, 0.4] }); });
    for (let i = 0; i < 4; i++) add(head, new T.Cone(0.04, 0.16, 4), M.gold, { p: [0, 0.32 - i * 0.1, -0.28 - i * 0.07], r: [-0.8, 0, 0] });
    // tail with flame tip
    const tail = grp("Tail", body, 0, 0.95, -0.3);
    const tc = new T.Curve([new T.V3(0, 0, 0), new T.V3(0, -0.1, -0.5), new T.V3(0.15, -0.05, -1.0), new T.V3(0.35, 0.15, -1.4), new T.V3(0.3, 0.4, -1.6)]);
    add(tail, new T.Tube(tc, 20, 0.2, 8, false), M.scale, {});
    for (let i = 0; i < 4; i++) add(tail, new T.Cone(0.06, 0.17, 5), M.gold, { p: [0.04 * i, 0.2 - i * 0.02, -0.15 - i * 0.28], r: [0, 0, 0] });
    const fl = grp("Flame", tail, 0.3, 0.5, -1.62);
    const flames = [[0, 0, 0, 0.17, 0.55, M.flame], [0.07, -0.05, 0.03, 0.11, 0.38, M.flame2], [-0.07, -0.04, -0.02, 0.1, 0.34, M.flame]].map(([x, y, z, r, h, mt]) => add(fl, new T.Cone(r, h, 8), mt, { p: [x, y + h / 2, z] }));
    // fire magic (the "weapon"): glowing ember orb in the hand
    const weapon = grp("Weapon", armR, 0.02, -0.92, 0.22);
    const ember = add(weapon, new T.Sphere(0.14, 10, 8), M.flame2, { n: "Ember" });
    add(weapon, new T.Cone(0.12, 0.4, 7), M.flame, { p: [0, 0.22, 0] }); add(weapon, new T.Cone(0.07, 0.3, 6), M.flame2, { p: [0.05, 0.2, 0.02] });
    root.userData = { body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon, head, tick: function (time, st, mv) { wings.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * (0.1 + Math.sin(time * (mv ? 7 : 2.4)) * (mv ? 0.28 : 0.1)); }); tail.rotation.y = Math.sin(time * 1.8) * 0.18; fl.scale.setScalar(1 + Math.sin(time * 9) * 0.12); ember.scale.setScalar(1 + Math.sin(time * 7) * 0.1); } };
    return root;
  }

  /* =============================== FROST =============================== */
  function frost(T, cfg, enemy, helpers) {
    const k = K(T); k.T = T; const { std, add, grp, aim } = k;
    const blue = 0x1f58d8, blueD = 0x12328a, silver = 0xd4dcec, ice = 0x7ce6ff, hair = 0xe8ecf8, skin = 0xfbd6c4, cape = 0x4a60e8;
    const tx = k.tex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#2a6ff0"); g.addColorStop(1, "#15348f"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "rgba(140,235,255,0.75)"; x.lineWidth = 3; for (let i = 0; i < 6; i++) { const cx = 40 + (i % 3) * 80, cy = 70 + Math.floor(i / 3) * 110; for (let a = 0; a < 3; a++) { x.beginPath(); x.moveTo(cx + Math.cos(a * PI / 3) * 22, cy + Math.sin(a * PI / 3) * 22); x.lineTo(cx - Math.cos(a * PI / 3) * 22, cy - Math.sin(a * PI / 3) * 22); x.stroke(); } } });
    const capeTx = k.tex(256, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#5a74f0"); g.addColorStop(1, "#2a3aa8"); x.fillStyle = g; x.fillRect(0, 0, w, h); x.strokeStyle = "#d4dcec"; x.lineWidth = 10; x.strokeRect(5, 5, w - 10, h - 10); x.strokeStyle = "rgba(160,240,255,0.9)"; x.lineWidth = 4; for (let a = 0; a < 3; a++) { x.beginPath(); x.moveTo(128 + Math.cos(a * PI / 3) * 50, 150 + Math.sin(a * PI / 3) * 50); x.lineTo(128 - Math.cos(a * PI / 3) * 50, 150 - Math.sin(a * PI / 3) * 50); x.stroke(); } });
    const M = { armor: std(0xffffff, 0.3, 0.3, 0x081a60, 0.5, { map: tx }), blue: std(blue, 0.35, 0.3, 0x081a60, 0.5), dark: std(blueD, 0.5, 0.2, 0x061040, 0.4), silver: std(silver, 0.3, 0.45, 0x303a50, 0.5), ice: std(ice, 0.08, 0.1, ice, 1.4, { transparent: true, opacity: 0.92 }), iceS: std(0xcff6ff, 0.05, 0.1, 0x7ce6ff, 0.8, { transparent: true, opacity: 0.8 }), skin: std(skin, 0.6, 0.02), hair: std(hair, 0.4, 0.15, 0x5a6890, 0.35),
      capeF: std(0xffffff, 0.6, 0.05, 0x101a60, 0.3, { map: capeTx, side: 0 }), capeB: std(0xffffff, 0.6, 0.05, 0x101a60, 0.3, { map: capeTx, side: 1 }),
      face: k.face((x) => { x.fillStyle = "#fbd6c4"; x.fillRect(0, 0, 512, 256); x.fillStyle = "rgba(240,140,160,0.25)"; [-58, 58].forEach((d) => { x.beginPath(); x.ellipse(256 + d, 170, 22, 11, 0, 0, PI * 2); x.fill(); }); eye(x, 180, 150, "#a0f0ff", "#1060d0", 40, 42, "#2a3050"); eye(x, 332, 150, "#a0f0ff", "#1060d0", 40, 42, "#2a3050"); x.strokeStyle = "#8a98b8"; x.lineWidth = 7; x.lineCap = "round"; x.beginPath(); x.moveTo(145, 98); x.quadraticCurveTo(185, 86, 222, 100); x.stroke(); x.beginPath(); x.moveTo(290, 100); x.quadraticCurveTo(327, 86, 367, 98); x.stroke(); x.strokeStyle = "rgba(145,86,62,0.6)"; x.lineWidth = 3; x.beginPath(); x.moveTo(256, 160); x.lineTo(253, 170); x.lineTo(261, 171); x.stroke(); x.strokeStyle = "#b0506a"; x.lineWidth = 4.5; x.beginPath(); x.moveTo(236, 186); x.quadraticCurveTo(258, 194, 278, 184); x.stroke(); }) };
    const root = rig(T, "Frost", helpers, enemy ? 0xed634b : cfg.colors.glow, 0.92);
    const body = grp("Body", root, 0, 0, 0);
    const torso = grp("Torso", body, 0, 1.1, 0);
    add(torso, new T.Cyl(0.27, 0.23, 0.52, 12), M.armor, { p: [0, 0.2, 0], s: [1.05, 1, 0.8] });
    add(torso, new T.Sphere(0.25, 12, 10), M.armor, { p: [0, 0.38, 0.05], s: [1.1, 0.7, 0.85] });
    add(torso, new T.Oct(0.1, 0), M.ice, { p: [0, 0.3, 0.24], s: [1, 1.3, 0.5] });
    add(torso, new T.Cyl(0.3, 0.28, 0.1, 12), M.silver, { p: [0, -0.03, 0], s: [1, 1, 0.9] }); add(torso, new T.Oct(0.1, 0), M.ice, { p: [0, -0.03, 0.27], s: [1, 1.4, 0.5] });
    [-1, 1].forEach((s) => { add(torso, new T.Sphere(0.21, 12, 10), M.blue, { p: [s * 0.4, 0.5, 0], s: [1.15, 0.8, 1.05] }); add(torso, new T.Torus(0.19, 0.03, 6, 14), M.silver, { p: [s * 0.4, 0.45, 0], r: [PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) add(torso, new T.Oct(0.06, 0), M.ice, { p: [s * (0.44 + i * 0.03), 0.6 + i * 0.07, (i - 1) * 0.06], s: [0.7, 1.7, 0.7], r: [0, 0, -s * (0.3 + i * 0.15)] }); });
    // layered skirt panels
    const skirt = grp("Skirt", body, 0, 0.98, 0);
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; const p = add(skirt, new T.Box(0.26, 0.55, 0.025), i % 2 ? M.blue : M.dark, { p: [Math.cos(a) * 0.36, -0.22, Math.sin(a) * 0.36], r: [0.12 * Math.sin(a), -a + PI / 2, 0.12 * Math.cos(a)] }); }
    add(skirt, new T.Box(0.2, 0.6, 0.03), M.silver, { p: [0, -0.25, 0.4] }); add(skirt, new T.Oct(0.07, 0), M.ice, { p: [0, -0.1, 0.43], s: [1, 1.5, 0.4] });
    const mats = { pants: M.dark, boot: M.silver, sleeve: M.blue, glove: M.dark, hand: M.skin, shoulder: M.blue };
    const legL = leg(k, body, "Leg_L", -1, mats, { knee: M.ice, cuff: M.silver }), legR = leg(k, body, "Leg_R", 1, mats, { knee: M.ice, cuff: M.silver });
    const armL = arm(k, body, "Arm_L", -1, mats), armR = arm(k, body, "Arm_R", 1, mats);
    [armL, armR].forEach((a) => add(a, new T.Cyl(0.11, 0.1, 0.16, 8), M.silver, { p: [0, -0.5, 0] }));
    // head + long silver hair + ice tiara
    const head = grp("Head", body, 0, 1.96, 0); head.scale.setScalar(1.3);
    add(head, new T.Sphere(0.28, 18, 14), M.skin, { s: [1, 1.05, 1] }); k.facePatch(head, M.face, 0.288, 0.74, 0.4, 0.0, 0);
    const hairG = grp("Hair", head, 0, 0, 0);
    add(hairG, new T.Sphere(0.31, 16, 12), M.hair, { p: [0, 0.07, -0.05], s: [1.06, 1, 1.06] });
    for (let i = 0; i < 9; i++) { const sx = (i - 4) * 0.075; const c = add(hairG, new T.Cone(0.075, 0.9 + (i % 3) * 0.12, 7), M.hair, { p: [sx * 1.5, -0.45, -0.25 + Math.abs(sx) * 0.1] }); c.rotation.x = PI + 0.1; c.rotation.z = sx * 0.5; }
    [-1, 1].forEach((s) => { add(hairG, new T.Cone(0.09, 0.5, 7), M.hair, { p: [s * 0.3, -0.15, 0.08], r: [PI, 0, s * 0.2] }); add(head, new T.Oct(0.04, 0), M.ice, { p: [s * 0.3, -0.2, 0.05], s: [1, 1.7, 1] }); add(head, new T.Cone(0.07, 0.34, 4), M.ice, { p: [s * 0.22, 0.2, 0.2], r: [0, 0, -s * 0.9] }); });
    add(head, new T.Torus(0.27, 0.025, 6, 20), M.silver, { p: [0, 0.16, 0.03], r: [PI / 2 - 0.35, 0, 0] });
    add(head, new T.Oct(0.1, 0), M.ice, { p: [0, 0.2, 0.26], s: [0.9, 1.6, 0.5] });
    // cape
    const cp = grp("Cape", torso, 0, 0.55, -0.26);
    const geo = () => { const g = new T.Plane(0.95, 1.5, 8, 10); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) { const v = (pa.getY(i) + 0.75) / 1.5; pa.setZ(i, -v * 0.2 + Math.sin(pa.getX(i) * 5) * 0.03 * (1 - v)); const x = pa.getX(i); pa.setX(i, x * (1 + (1 - v) * 0.25)); } g.computeVertexNormals(); return g; };
    add(cp, geo(), M.capeF, { p: [0, -0.75, 0.003] }); add(cp, geo(), M.capeB, { p: [0, -0.75, -0.003] });
    // crystal spear
    const spear = grp("Weapon", armR, 0.06, -0.66, 0.24); spear.rotation.x = 0.34 * PI;
    add(spear, new T.Cyl(0.028, 0.028, 2.0, 8), std(0x1a2c7a, 0.4, 0.4, 0x081a60, 0.4), { p: [0, 0.55, 0] });
    for (let i = 0; i < 3; i++) add(spear, new T.Torus(0.034, 0.011, 6, 10), M.silver, { p: [0, 0.15 + i * 0.9, 0], r: [PI / 2, 0, 0] });
    add(spear, new T.Cone(0.04, 0.2, 5), M.ice, { p: [0, -0.5, 0], r: [PI, 0, 0] });
    add(spear, new T.Cone(0.09, 0.5, 4), M.silver, { p: [0, 1.58, 0], r: [PI, 0, 0], s: [1, 1, 0.5] });
    const crystal = add(spear, new T.Oct(0.2, 0), M.ice, { p: [0, 1.95, 0], s: [0.7, 2.6, 0.5], n: "SpearCrystal" });
    [-1, 1].forEach((s) => add(spear, new T.Oct(0.09, 0), M.ice, { p: [s * 0.14, 1.72, 0], s: [0.6, 2.2, 0.4], r: [0, 0, -s * 0.5] }));
    add(spear, new T.Oct(0.08, 0), M.ice, { p: [0, 2.35, 0], s: [0.6, 2.0, 0.4] });
    root.userData = { body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon: spear, head, tick: function (time, st, mv) { cp.rotation.x = (mv ? 0.2 : 0.04) + Math.sin(time * 2) * 0.03; hairG.rotation.x = Math.sin(time * 2.3) * 0.03; crystal.material.emissiveIntensity = 1.3 + Math.sin(time * 3) * 0.3; } };
    return root;
  }

  const BUILDERS = { cipher, rumble, quill, blaze, frost };
  window.buildChampionV2 = function (id, T, cfg, enemy, helpers) {
    if (!T || !BUILDERS[id]) return null;
    return BUILDERS[id](T, cfg, enemy, helpers);
  };
})();
