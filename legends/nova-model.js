/* Math Legends — Nova, the Number Knight (v2 model)
 * Code-built Three.js model matched to Nova_Number_Knight_Sheet.png.
 * Rig contract used by the game (engine3d.js, function Oa):
 *   userData = { body, leftLeg, rightLeg, leftArm, rightArm, weapon, head, cape, tick }
 * Pivots: legs at the hips (y .84), arms at the shoulders (y 1.48), weapon inside the right arm.
 * T is the Three.js class map exposed by engine3d.js as window.__MLTHREE.
 */
(function () {
  "use strict";

  const PAL = {
    royal: 0x3f6cf2, royalDark: 0x2848c0, gold: 0xf5b81c, slate: 0x2a2430, silver: 0xc2c8d4,
    cyan: 0x3fd9ff, skin: 0xf4c49c, hairDark: 0x7a4a2a, hairMid: 0x8e5a30, hairLight: 0xb07a40,
    cape: 0x2f5fe8
  };

  function faceTexture(T) {
    const c = document.createElement("canvas");
    c.width = 512; c.height = 256;
    const x = c.getContext("2d");
    x.fillStyle = "#f4c49c"; x.fillRect(0, 0, 512, 256);
    const n = 256;
    // soft blush + jaw shading
    x.fillStyle = "rgba(235,128,112,0.28)";
    [-58, 58].forEach((d) => { x.beginPath(); x.ellipse(n + d, 168, 22, 11, 0, 0, Math.PI * 2); x.fill(); });
    const eye = (cx, lookDir) => {
      x.fillStyle = "#ffffff"; x.beginPath(); x.ellipse(cx, 142, 19, 19, 0, 0, Math.PI * 2); x.fill();
      const g = x.createRadialGradient(cx + lookDir, 139, 3, cx + lookDir, 144, 16);
      g.addColorStop(0, "#8ff0ff"); g.addColorStop(1, "#1668c4");
      x.fillStyle = g; x.beginPath(); x.ellipse(cx + lookDir, 144, 13.5, 16, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#0a1224"; x.beginPath(); x.ellipse(cx + lookDir, 145, 7, 9, 0, 0, Math.PI * 2); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(cx + lookDir - 5, 136, 5, 0, Math.PI * 2); x.fill();
      x.beginPath(); x.arc(cx + lookDir + 5, 150, 2.4, 0, Math.PI * 2); x.fill();
      // upper lid (slightly lowered = confident look)
      x.strokeStyle = "#1a1212"; x.lineWidth = 6; x.lineCap = "round";
      x.beginPath(); x.moveTo(cx - 21, 138); x.quadraticCurveTo(cx, 124, cx + 21, 136); x.stroke();
    };
    eye(n - 38, 1.5); eye(n + 38, 1.5);
    // brows: lowered inner ends, a touch of attitude
    x.strokeStyle = "#4a2815"; x.lineWidth = 7; x.lineCap = "round";
    x.beginPath(); x.moveTo(n - 64, 112); x.quadraticCurveTo(n - 40, 104, n - 15, 120); x.stroke();
    x.beginPath(); x.moveTo(n + 64, 108); x.quadraticCurveTo(n + 40, 102, n + 15, 118); x.stroke();
    // nose
    x.strokeStyle = "rgba(145,86,62,0.6)"; x.lineWidth = 3;
    x.beginPath(); x.moveTo(n, 156); x.lineTo(n - 3, 167); x.lineTo(n + 5, 168); x.stroke();
    // smirk (default "Confident" expression)
    x.strokeStyle = "#7a3528"; x.lineWidth = 4.5;
    x.beginPath(); x.moveTo(n - 16, 183); x.quadraticCurveTo(n + 2, 192, n + 22, 176); x.stroke();
    x.beginPath(); x.moveTo(n + 22, 176); x.lineTo(n + 27, 172); x.stroke();
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGB;
    return t;
  }

  function armorTexture(T) {
    // fine panel lines + gold inlay for the royal blue armor
    const c = document.createElement("canvas");
    c.width = 256; c.height = 256;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, "#5a8cff"); g.addColorStop(1, "#2f58e0");
    x.fillStyle = g; x.fillRect(0, 0, 256, 256);
    x.strokeStyle = "rgba(255,200,70,0.85)"; x.lineWidth = 6; x.strokeRect(8, 8, 240, 240);
    x.strokeStyle = "rgba(160,200,255,0.35)"; x.lineWidth = 3;
    x.beginPath(); x.moveTo(128, 14); x.lineTo(128, 242); x.moveTo(24, 96); x.lineTo(128, 150); x.lineTo(232, 96); x.stroke();
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGB;
    return t;
  }

  function capeTexture(T) {
    // royal-blue cloth with the gold border + diamond emblems from the art sheet
    const c = document.createElement("canvas");
    c.width = 256; c.height = 512;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, "#3d6cf5"); g.addColorStop(1, "#2447c9");
    x.fillStyle = g; x.fillRect(0, 0, 256, 512);
    x.fillStyle = "#f5b81c";
    x.fillRect(0, 0, 14, 512); x.fillRect(242, 0, 14, 512); x.fillRect(0, 486, 256, 26);
    x.strokeStyle = "rgba(255,225,140,0.7)"; x.lineWidth = 3; x.strokeRect(22, 8, 212, 468);
    const dia = (cx, cy, w, h) => { x.beginPath(); x.moveTo(cx, cy - h); x.lineTo(cx + w, cy); x.lineTo(cx, cy + h); x.lineTo(cx - w, cy); x.closePath(); x.fill(); };
    x.fillStyle = "#f5b81c"; dia(128, 400, 26, 44); dia(60, 440, 12, 22); dia(196, 440, 12, 22);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGB;
    return t;
  }

  window.buildNovaModel = function (T, cfg, enemy, helpers) {
    if (!T) return null;
    const PI = Math.PI;
    const std = (color, rough, metal, emissive, ei, extra) =>
      new T.Std(Object.assign({ color, roughness: rough, metalness: metal, emissive: emissive || 0, emissiveIntensity: ei || 0 }, extra || {}));

    const capeMap = capeTexture(T);
    const M = {
      blue: std(PAL.royal, 0.38, 0.12, 0x0b1f70, 0.55, { map: armorTexture(T) }),
      blueFlat: std(PAL.royal, 0.4, 0.12, 0x0b1f70, 0.5),
      blueDark: std(PAL.royalDark, 0.5, 0.1, 0x081850, 0.4),
      gold: std(PAL.gold, 0.3, 0.4, 0x5a3c00, 0.7),
      slate: std(PAL.slate, 0.7, 0.15),
      silver: std(PAL.silver, 0.35, 0.35, 0x303846, 0.5),
      cyan: std(PAL.cyan, 0.1, 0.1, PAL.cyan, 1.4),
      skin: std(PAL.skin, 0.6, 0.02),
      hairDark: std(PAL.hairDark, 0.6, 0.05),
      hairMid: std(PAL.hairMid, 0.55, 0.06),
      hairLight: std(PAL.hairLight, 0.5, 0.06),
      cape: std(PAL.cape, 0.7, 0.05, 0, 0, { side: T.DoubleSide }),
      capeFront: std(0xffffff, 0.7, 0.05, 0, 0, { side: 0, map: capeMap }),
      capeBack: std(0xffffff, 0.7, 0.05, 0, 0, { side: 1, map: capeMap }),
      face: std(0xffffff, 0.58, 0, 0, 0, { map: faceTexture(T) })
    };

    function add(parent, geo, mat, o) {
      const m = new T.Mesh(geo, mat);
      if (o) {
        if (o.p) m.position.set(o.p[0], o.p[1], o.p[2]);
        if (o.r) m.rotation.set(o.r[0], o.r[1], o.r[2]);
        if (o.s) m.scale.set(o.s[0], o.s[1], o.s[2]);
        if (o.n) m.name = o.n;
      }
      parent.add(m);
      return m;
    }
    function grp(name, parent, x, y, z) {
      const g = new T.Group(); g.name = name; g.position.set(x || 0, y || 0, z || 0);
      if (parent) parent.add(g);
      return g;
    }
    function ring(parent, r, tube, mat, y, sx, sz) {
      return add(parent, new T.Torus(r, tube, 8, 28), mat, { p: [0, y, 0], r: [PI / 2, 0, 0], s: [sx || 1, sz || 1, 1] });
    }
    function gem(parent, r, x, y, z, sx, sy, sz) {
      return add(parent, new T.Oct(r, 0), M.cyan, { p: [x, y, z], s: [sx || 1, sy || 1.35, sz || 0.6] });
    }
    // aim a mesh's +Y along a direction
    function aim(m, dx, dy, dz) {
      const d = new T.V3(dx, dy, dz).normalize();
      m.quaternion.setFromUnitVectors(new T.V3(0, 1, 0), d);
    }

    const root = new T.Group(); root.name = "Nova";
    if (helpers && helpers.ring) helpers.ring(root, enemy ? 0xed634b : cfg.colors.glow, 0.92);
    const body = grp("Body", root, 0, 0, 0);

    /* ---------------- LEGS ---------------- */
    function buildLeg(side) {
      const L = grp(side < 0 ? "Leg_L" : "Leg_R", body, side * 0.2, 0.84, 0);
      // thigh (dark undersuit) + side tasset plate
      add(L, new T.Capsule(0.125, 0.3, 8, 12), M.slate, { p: [0, -0.2, 0] });
      // knee cop: silver cap with gold edge and cyan gem
      add(L, new T.Sphere(0.16, 14, 10, 0, PI * 2, 0, PI * 0.6), M.silver, { p: [0, -0.44, 0.05], r: [PI * 0.5 + 0.2, 0, 0], s: [1, 1, 0.85] });
      add(L, new T.Torus(0.15, 0.028, 8, 18), M.gold, { p: [0, -0.44, 0.07], r: [0.15, 0, 0] });
      gem(L, 0.055, 0, -0.44, 0.19, 1, 1.3, 0.6);
      // shin guard (blue front, silver sides) as a lathe with gold bands
      const sh = [new T.V2(0.13, -0.8), new T.V2(0.155, -0.7), new T.V2(0.135, -0.52), new T.V2(0.15, -0.5)];
      add(L, new T.Lathe(sh, 14), M.blue, { p: [0, 0, 0.01] });
      add(L, new T.Box(0.11, 0.3, 0.05), M.silver, { p: [0, -0.64, 0.145] });
      ring(L, 0.145, 0.022, M.gold, -0.52, 1, 1);
      ring(L, 0.13, 0.022, M.gold, -0.78, 1, 1);
      // boot: dark slate heel + toe, silver toe cap with gold trim
      add(L, new T.Box(0.22, 0.12, 0.38), M.slate, { p: [0, -0.8, 0.07] });
      add(L, new T.Sphere(0.12, 12, 10, 0, PI * 2, 0, PI * 0.55), M.silver, { p: [0, -0.8, 0.22], r: [PI / 2 - 0.2, 0, 0], s: [1.05, 1, 1.25] });
      add(L, new T.Box(0.24, 0.025, 0.4), M.gold, { p: [0, -0.855, 0.07] });
      return L;
    }
    const legL = buildLeg(-1), legR = buildLeg(1);

    /* ---------------- HIPS / BELT / TASSETS ---------------- */
    const hips = grp("Hips", body, 0, 0, 0);
    add(hips, new T.Box(0.58, 0.16, 0.34), M.slate, { p: [0, 0.86, 0] });
    ring(hips, 0.3, 0.04, M.gold, 0.94, 1.05, 0.72);
    add(hips, new T.Box(0.14, 0.14, 0.05), M.gold, { p: [0, 0.94, 0.25] });
    gem(hips, 0.045, 0, 0.94, 0.285, 1, 1.2, 0.5);
    // front + side tassets (blue plates with gold edges)
    [[-0.27, 0.12], [0.27, -0.12]].forEach(([x, rz]) => {
      add(hips, new T.Box(0.16, 0.4, 0.05), M.blueFlat, { p: [x, 0.72, 0.18], r: [-0.1, 0, rz] });
      add(hips, new T.Box(0.17, 0.035, 0.06), M.gold, { p: [x + (x < 0 ? 0.01 : -0.01), 0.52, 0.2], r: [-0.1, 0, rz] });
    });
    // front tabard between the tassets (cloth panel with gold diamond)
    add(hips, new T.Box(0.26, 0.46, 0.03), M.blueDark, { p: [0, 0.69, 0.2], r: [-0.06, 0, 0] });
    add(hips, new T.Oct(0.07, 0), M.gold, { p: [0, 0.68, 0.225], s: [1, 1.5, 0.3] });

    /* ---------------- TORSO ---------------- */
    const torso = grp("Torso", body, 0, 0, 0);
    // abdomen
    add(torso, new T.Cyl(0.25, 0.28, 0.26, 16), M.slate, { p: [0, 1.04, 0], s: [1.04, 1, 0.78] });
    // chest plate
    const chestProfile = [new T.V2(0.27, 1.12), new T.V2(0.25, 1.22), new T.V2(0.4, 1.5), new T.V2(0.36, 1.6), new T.V2(0.2, 1.66)];
    add(torso, new T.Lathe(chestProfile, 20), M.blue, { s: [1.08, 1, 0.8] });
    // gold chevron + collar ring + central gem
    ring(torso, 0.3, 0.05, M.gold, 1.2, 1.08, 0.84);
    ring(torso, 0.3, 0.045, M.gold, 1.6, 1.0, 0.8);
    add(torso, new T.Box(0.2, 0.04, 0.05), M.gold, { p: [-0.12, 1.44, 0.3], r: [0, 0, 0.55] });
    add(torso, new T.Box(0.2, 0.04, 0.05), M.gold, { p: [0.12, 1.44, 0.3], r: [0, 0, -0.55] });
    add(torso, new T.Oct(0.11, 0), M.gold, { p: [0, 1.36, 0.3], s: [1, 1.3, 0.55] });
    gem(torso, 0.075, 0, 1.36, 0.335, 0.9, 1.3, 0.55);
    // pectoral ridges
    [-0.17, 0.17].forEach((x) => add(torso, new T.Box(0.2, 0.17, 0.06), M.blueFlat, { p: [x, 1.46, 0.28], r: [-0.25, 0, x < 0 ? 0.15 : -0.15] }));
    // gorget
    add(torso, new T.Cyl(0.15, 0.2, 0.1, 14), M.silver, { p: [0, 1.67, 0] });
    ring(torso, 0.17, 0.025, M.gold, 1.72, 1, 1);

    /* ---------------- ARMS ---------------- */
    function pauldron(parent, side) {
      const P = grp("Pauldron_" + (side < 0 ? "L" : "R"), parent, 0, 0, 0);
      add(P, new T.Sphere(0.27, 16, 12, 0, PI * 2, 0, PI * 0.58), M.blue, { r: [0, 0, -side * 0.42], s: [1.05, 0.95, 1.05] });
      add(P, new T.Torus(0.262, 0.036, 8, 28), M.gold, { p: [side * 0.025, -0.075, 0], r: [PI / 2, 0, 0] });
      add(P, new T.Sphere(0.3, 16, 10, 0, PI * 2, PI * 0.3, PI * 0.2), M.blueFlat, { p: [side * 0.04, -0.1, 0], s: [1.0, 0.8, 1.0] });
      add(P, new T.Torus(0.285, 0.03, 8, 28), M.gold, { p: [side * 0.04, -0.2, 0], r: [PI / 2, 0, 0] });
      gem(P, 0.07, side * 0.13, 0.17, 0.13, 1, 1.3, 0.6);
      add(P, new T.Cone(0.04, 0.16, 6), M.gold, { p: [side * 0.18, 0.2, 0.0], r: [0, 0, -side * 0.5] });
      return P;
    }
    function buildArm(side) {
      const A = grp(side < 0 ? "Arm_L" : "Arm_R", body, side * 0.5, 1.48, 0);
      pauldron(A, side);
      add(A, new T.Capsule(0.1, 0.32, 6, 10), M.slate, { p: [0, -0.28, 0] });
      ring(A, 0.115, 0.024, M.gold, -0.43, 1, 1);
      // forearm bracer: blue w/ silver cuff and gold rings
      add(A, new T.Cyl(0.125, 0.095, 0.3, 14), M.blue, { p: [0, -0.56, 0] });
      add(A, new T.Cyl(0.135, 0.13, 0.05, 14), M.silver, { p: [0, -0.42, 0] });
      ring(A, 0.12, 0.022, M.gold, -0.5, 1, 1);
      ring(A, 0.1, 0.02, M.gold, -0.68, 1, 1);
      add(A, new T.Box(0.07, 0.2, 0.03), M.gold, { p: [0, -0.56, 0.12] });
      return A;
    }
    const armL = buildArm(-1), armR = buildArm(1);
    // left hand: black fingerless glove, relaxed fist
    add(armL, new T.Sphere(0.105, 12, 10), M.slate, { p: [0, -0.77, 0.02], s: [1, 1.1, 1] });
    for (let i = 0; i < 4; i++) add(armL, new T.Capsule(0.028, 0.06, 4, 6), M.skin, { p: [-0.065 + i * 0.043, -0.84, 0.07], r: [PI * 0.5, 0, 0] });
    add(armL, new T.Capsule(0.032, 0.07, 4, 6), M.slate, { p: [0.09, -0.74, 0.06], r: [0.2, 0, -0.9] });

    /* ---------------- SWORD (Nova's Crystal Sword) ---------------- */
    const sword = grp("Weapon", armR, 0.06, -0.66, 0.24);
    sword.rotation.x = PI * 0.34;
    // right fist wrapped around the grip
    add(sword, new T.Sphere(0.11, 12, 10), M.slate, { p: [0, -0.01, 0], s: [1.05, 1.1, 1.05] });
    for (let i = 0; i < 4; i++) add(sword, new T.Capsule(0.028, 0.07, 4, 6), M.skin, { p: [-0.065 + i * 0.043, -0.01, 0.1], r: [0, 0, PI / 2] });
    // grip + pommel
    add(sword, new T.Cyl(0.038, 0.042, 0.34, 8), M.slate, { p: [0, -0.1, 0] });
    for (let i = 0; i < 3; i++) ring(sword, 0.044, 0.01, M.gold, -0.2 + i * 0.1, 1, 1);
    add(sword, new T.Oct(0.085, 0), M.gold, { p: [0, -0.3, 0], s: [1, 1.1, 1] });
    gem(sword, 0.045, 0, -0.3, 0.075, 1, 1.2, 0.6);
    // winged cross-guard
    add(sword, new T.Box(0.46, 0.07, 0.1), M.gold, { p: [0, 0.09, 0] });
    [-1, 1].forEach((s) => {
      add(sword, new T.Cone(0.06, 0.26, 4), M.gold, { p: [s * 0.3, 0.1, 0], r: [0, 0, -s * PI / 2 + s * 0.2] });
      add(sword, new T.Cone(0.045, 0.16, 4), M.gold, { p: [s * 0.2, 0.2, 0], r: [0, 0, -s * 0.5] });
    });
    add(sword, new T.Oct(0.085, 0), M.gold, { p: [0, 0.1, 0.0], s: [1.2, 1.5, 0.9] });
    gem(sword, 0.055, 0, 0.1, 0.07, 1, 1.4, 0.6);
    // crystal blade: a diamond-section crystal with bright core and soft glow shell
    const blade = new T.Shape();
    blade.moveTo(-0.075, 0.14); blade.lineTo(0.075, 0.14); blade.lineTo(0.1, 1.3); blade.lineTo(0.0, 1.85);
    blade.lineTo(-0.1, 1.3); blade.closePath();
    add(sword, new T.Extrude(blade, { depth: 0.09, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.025, bevelSegments: 2 }), std(0x35c9ff, 0.15, 0.1, 0x1aa8f0, 0.9), { p: [0, 0, -0.045] });
    const core = new T.Shape();
    core.moveTo(-0.02, 0.18); core.lineTo(0.02, 0.18); core.lineTo(0.03, 1.28); core.lineTo(0.0, 1.6); core.lineTo(-0.03, 1.28); core.closePath();
    add(sword, new T.Extrude(core, { depth: 0.14, bevelEnabled: false }), std(0xbff6ff, 0.05, 0, 0x9cecff, 1.3), { p: [0, 0, -0.07] });
    add(sword, new T.Box(0.2, 0.05, 0.09), M.blueFlat, { p: [0, 0.2, 0] });
    const glow = add(sword, new T.Cyl(0.0, 0.2, 1.9, 4, 1, true), std(PAL.cyan, 0.2, 0, PAL.cyan, 1.0, { transparent: true, opacity: 0.16, depthWrite: false }), { p: [0, 1.0, 0], r: [0, PI / 4, 0], s: [1, 1, 0.45] });
    glow.name = "BladeGlow";

    /* ---------------- HEAD ---------------- */
    const head = grp("Head", body, 0, 1.9, 0);
    add(head, new T.Cyl(0.1, 0.12, 0.2, 10), M.skin, { p: [0, -0.26, 0] });
    const skull = add(head, new T.Sphere(0.29, 28, 22), M.face, { s: [0.95, 1.04, 0.95], r: [0, -PI / 2, 0] });
    skull.name = "Face";
    [-1, 1].forEach((s) => add(head, new T.Sphere(0.055, 8, 8), M.skin, { p: [s * 0.275, -0.01, 0], s: [0.5, 1, 0.8] }));
    // hair: dark cap + layered spikes
    add(head, new T.Sphere(0.31, 20, 16, 0, PI * 2, 0, PI * 0.55), M.hairMid, { p: [0, 0.05, -0.04], r: [-0.3, 0, 0] });
    const hair = grp("Hair", head, 0, 0.05, 0);
    // [dirX,dirY,dirZ, length, radius, material]
    const spikes = [
      // fringe / bangs sweeping forward over the brow
      [0.0, 0.6, 1.0, 0.34, 0.1, M.hairMid], [-0.45, 0.5, 0.95, 0.32, 0.095, M.hairLight], [0.5, 0.45, 0.95, 0.32, 0.095, M.hairMid],
      [-0.85, 0.35, 0.7, 0.28, 0.08, M.hairMid], [0.85, 0.3, 0.7, 0.28, 0.08, M.hairLight],
      // crown spikes sweeping up and back
      [0.0, 1.0, 0.35, 0.46, 0.12, M.hairLight], [-0.5, 1.0, 0.1, 0.44, 0.115, M.hairMid], [0.5, 1.0, 0.1, 0.44, 0.115, M.hairLight],
      [-0.2, 1.0, -0.4, 0.42, 0.11, M.hairMid], [0.25, 1.0, -0.4, 0.42, 0.11, M.hairLight],
      // side + back volume
      [-1.0, 0.4, -0.1, 0.3, 0.1, M.hairMid], [1.0, 0.4, -0.1, 0.3, 0.1, M.hairLight],
      [-0.5, 0.3, -1.0, 0.34, 0.11, M.hairMid], [0.5, 0.3, -1.0, 0.34, 0.11, M.hairLight], [0.0, 0.1, -1.0, 0.34, 0.12, M.hairMid],
      [-0.4, -0.2, -1.0, 0.3, 0.1, M.hairMid], [0.4, -0.2, -1.0, 0.3, 0.1, M.hairMid]
    ];
    spikes.forEach(([dx, dy, dz, len, r, mat]) => {
      const d = new T.V3(dx, dy, dz).normalize();
      const c = add(hair, new T.Cone(r, len, 7), mat);
      c.position.set(d.x * 0.27, d.y * 0.27, d.z * 0.27);
      aim(c, dx, dy * 1.0, dz);
      c.translateY(len * 0.35);
    });

    /* ---------------- CAPE ---------------- */
    const cape = grp("Cape", body, 0, 1.6, -0.28);
    function capeGeo(w, h, spread, trim) {
      const geo = new T.Plane(w, h, 10, 14);
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const u = p.getX(i) / (w / 2);            // -1..1 across
        const v = (p.getY(i) + h / 2) / h;        // 0 bottom .. 1 top
        const t = 1 - v;                          // 0 top .. 1 bottom
        const width = 0.46 + spread * t;          // widens toward hem
        const x = u * (w / 2) * width * (trim ? 1.02 : 1);
        let z = -t * 0.34 - Math.pow(t, 1.6) * 0.18 + Math.abs(u) * Math.abs(u) * 0.2 * (0.6 + t) - (trim ? 0.012 : 0);
        z += Math.sin(u * 3.2 + t * 2.2) * 0.04 * t;
        let y = -t * h;
        // scalloped hem: 3 pointed tails
        if (t > 0.97) y -= (0.5 - Math.abs(((u * 1.5 + 1.5) % 1) - 0.5)) * 0.16;
        p.setXYZ(i, x, y + 0.0, z);
      }
      geo.computeVertexNormals();
      return geo;
    }
    add(cape, capeGeo(1.7, 1.75, 0.95, false), M.capeFront, { n: "CapeCloth_Front", p: [0, 0, 0.006], s: [1, 1, 1] });
    add(cape, capeGeo(1.7, 1.75, 0.95, false), M.capeBack, { n: "CapeCloth_Back", p: [0, 0, -0.006], s: [1, 1, 1] });
    // gold diamond emblem
    
    // cape clasps at the shoulders
    [-1, 1].forEach((s) => add(cape, new T.Sphere(0.07, 10, 8), M.gold, { p: [s * 0.36, 0.06, 0.22] }));

    root.userData = {
      body, leftLeg: legL, rightLeg: legR, leftArm: armL, rightArm: armR, weapon: sword, head, cape,
      tick: function (time, st, moving) {
        // light secondary motion: cape swings with movement, hair bobs
        const sway = Math.sin(time * 2.2) * 0.03;
        cape.rotation.x = (moving ? 0.22 + Math.sin(time * 10) * 0.05 : 0.05) + sway;
        hair.rotation.x = Math.sin(time * 2.6) * 0.02;
        glow.material.opacity = 0.14 + Math.sin(time * 3) * 0.03;
      }
    };
    return root;
  };
})();
