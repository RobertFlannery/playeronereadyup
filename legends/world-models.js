/* Math Legends — Emerald Forest Arena world + battlefield units (v2)
 * Code-built Three.js scenery matched to Emerald_Forest_Arena_Environment_Concept.png and
 * Battlefield_Asset_Sheet.png. Gameplay stays a single mid lane along the X axis (z = 0):
 * blue base x=-24, red base x=+24, towers x=+-17, Golem den z=-8.2, Void Crystal z=+6.8, river x=0.
 * The top and bottom lanes, jungle, Dragon's Crater etc. are scenery only.
 * T = Three.js class map exposed by engine3d.js as window.__MLTHREE.
 */
(function () {
  "use strict";
  const PI = Math.PI;
  const TEAM = { blue: { main: 0x2a7bff, light: 0x7fd0ff, dark: 0x1a3d8f, glow: 0x45dfff }, red: { main: 0xe8433a, light: 0xffa24a, dark: 0x7a1f22, glow: 0xff5a4a } };

  // deterministic pseudo-random
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function noise(x, z) {
    return Math.sin(x * 0.37 + 1.3) * Math.cos(z * 0.43 - 0.7) * 0.5 + Math.sin(x * 0.91 + z * 0.77) * 0.25 + Math.sin(x * 0.19 - z * 0.23) * 0.25;
  }

  function kit(T) {
    const std = (color, rough, metal, emissive, ei, extra) =>
      new T.Std(Object.assign({ color, roughness: rough == null ? 0.7 : rough, metalness: metal || 0, emissive: emissive || 0, emissiveIntensity: ei || 0 }, extra || {}));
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
    const grp = (parent, x, y, z, name) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); if (name) g.name = name; if (parent) parent.add(g); return g; };
    const aim = (m, dx, dy, dz) => { m.quaternion.setFromUnitVectors(new T.V3(0, 1, 0), new T.V3(dx, dy, dz).normalize()); };
    return { std, add, grp, aim };
  }

  function canvasTex(T, w, h, draw, repeat) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGB;
    if (repeat) { t.wrapS = t.wrapT = 1000; t.repeat.set(repeat[0], repeat[1]); }
    return t;
  }

  function symbolTexture(T, sym, base, trim, glow) {
    return canvasTex(T, 128, 256, (x, w, h) => {
      const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, base); g.addColorStop(1, "#0d1c3d");
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      x.strokeStyle = trim; x.lineWidth = 8; x.strokeRect(5, 5, w - 10, h - 10);
      x.fillStyle = glow; x.font = "bold 84px serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(sym, w / 2, h * 0.42);
      x.fillStyle = trim; x.beginPath(); x.moveTo(w / 2 - 22, h * 0.82); x.lineTo(w / 2, h * 0.9); x.lineTo(w / 2 + 22, h * 0.82); x.lineTo(w / 2, h * 0.74); x.closePath(); x.fill();
    });
  }


  function mergeStatic(T, root, skip) {
    root.updateMatrixWorld(true);
    const groups = new Map();
    const meshes = [];
    root.traverse((o) => { if (o.isMesh && !skip.has(o) && o.geometry && o.geometry.attributes.position && o.geometry.attributes.normal) meshes.push(o); });
    const BG = Object.getPrototypeOf(Object.getPrototypeOf(new T.Plane(1, 1))).constructor;
    const BA = new T.Plane(1, 1).attributes.position.constructor;
    meshes.forEach((m) => { const k = m.material.uuid; if (!groups.has(k)) groups.set(k, { mat: m.material, list: [] }); groups.get(k).list.push(m); });
    groups.forEach((g) => {
      let nv = 0, ni = 0;
      g.list.forEach((m) => { const gm = m.geometry; nv += gm.attributes.position.count; ni += gm.index ? gm.index.count : gm.attributes.position.count; });
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), idx = new Uint32Array(ni), hasUV = g.list.every((m) => m.geometry.attributes.uv);
      let vo = 0, io = 0;
      g.list.forEach((m) => {
        const gm = m.geometry, e = m.matrixWorld.elements, P = gm.attributes.position, N = gm.attributes.normal, U = gm.attributes.uv;
        // inverse-transpose of the upper 3x3 for normals
        const a = e[0], b = e[4], c = e[8], d = e[1], f = e[5], h = e[9], i2 = e[2], j = e[6], k2 = e[10];
        const A = f * k2 - h * j, B = h * i2 - d * k2, C = d * j - f * i2, det = a * A + b * B + c * C || 1;
        const n00 = A / det, n01 = B / det, n02 = C / det, n10 = (c * j - b * k2) / det, n11 = (a * k2 - c * i2) / det, n12 = (b * i2 - a * j) / det, n20 = (b * h - c * f) / det, n21 = (c * d - a * h) / det, n22 = (a * f - b * d) / det;
        // normal matrix = (M^-1)^T ; rows above are M^-1 columns -> apply transposed
        for (let v = 0; v < P.count; v++) {
          const x = P.getX(v), y = P.getY(v), z = P.getZ(v);
          pos[(vo + v) * 3] = e[0] * x + e[4] * y + e[8] * z + e[12]; pos[(vo + v) * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]; pos[(vo + v) * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          const nx = N.getX(v), ny = N.getY(v), nz = N.getZ(v);
          let X = n00 * nx + n01 * ny + n02 * nz, Y = n10 * nx + n11 * ny + n12 * nz, Z = n20 * nx + n21 * ny + n22 * nz;
          const L = Math.hypot(X, Y, Z) || 1; nor[(vo + v) * 3] = X / L; nor[(vo + v) * 3 + 1] = Y / L; nor[(vo + v) * 3 + 2] = Z / L;
          if (hasUV) { uv[(vo + v) * 2] = U.getX(v); uv[(vo + v) * 2 + 1] = U.getY(v); }
        }
        const flip = (a * (f * k2 - h * j) + b * (h * i2 - d * k2) + c * (d * j - f * i2)) < 0; // mirrored transform flips winding
        const cnt = gm.index ? gm.index.count : P.count;
        for (let t = 0; t < cnt; t += 3) {
          const i0 = gm.index ? gm.index.getX(t) : t, i1 = gm.index ? gm.index.getX(t + 1) : t + 1, i22 = gm.index ? gm.index.getX(t + 2) : t + 2;
          idx[io + t] = vo + i0; idx[io + t + 1] = vo + (flip ? i22 : i1); idx[io + t + 2] = vo + (flip ? i1 : i22);
        }
        vo += P.count; io += cnt;
      });
      const geo = new BG();
      geo.setAttribute("position", new BA(pos, 3)); geo.setAttribute("normal", new BA(nor, 3)); if (hasUV) geo.setAttribute("uv", new BA(uv, 2));
      geo.setIndex(new (Object.getPrototypeOf(BA.prototype).constructor)(idx, 1));
      const mesh = new T.Mesh(geo, g.mat); mesh.name = "MergedStatic"; mesh.frustumCulled = false; root.add(mesh);
      g.list.forEach((m) => { if (m.parent) m.parent.remove(m); });
    });
  }

  /* ================== ARENA WORLD ================== */
  window.buildArenaWorld = function (T, scene) {
    if (!T) return null;
    const { std, add, grp, aim } = kit(T);
    const R = rng(20261217);
    const world = grp(scene, 0, 0, 0, "ArenaWorld");

    const sideLanes = [
      [[-21, -5], [-15, -11], [-6, -15.5], [6, -15.5], [15, -11], [21, -5]],
      [[-21, 5], [-15, 11], [-6, 15.5], [6, 15.5], [15, 11], [21, 5]]
    ].map((pts) => new T.Curve(pts.map((p) => new T.V3(p[0], 0, p[1])), false, "catmullrom", 0.5).getPoints(80));
    const distToSide = (x, z) => { let d = 99; for (const L of sideLanes) for (let i = 0; i < L.length; i += 2) { const dd = Math.hypot(x - L[i].x, z - L[i].z); if (dd < d) d = dd; } return d; };
    const height = (x, z) => {
      const lane = smooth(5.2, 9.5, Math.abs(z));
      const river = smooth(2.6, 5.5, Math.abs(x)) ;
      const side = smooth(2.2, 4.6, distToSide(x, z));
      const e = Math.pow(x / 41, 2) + Math.pow(z / 21.5, 2);
      const rim = smooth(0.78, 1.0, e) * 7;
      const rm = smooth(2.3, 3.9, Math.abs(x));
      return (Math.max(0, noise(x, z)) * 1.25 + 0.25) * lane * Math.max(rm * (Math.abs(z) < 7 ? river : 1), 0) * side * rm - (1 - rm) * 0.22 * smooth(4, 8, Math.abs(z)) - rim;
    };

    /* ---- terrain with vertex colours ---- */
    const tg = new T.Plane(84, 44, 126, 66);
    const pa = tg.attributes.position, BA = pa.constructor;
    const col = new Float32Array(pa.count * 3);
    const cA = new T.Color(0x2f9a52), cB = new T.Color(0x1d7a41), cC = new T.Color(0x6bd06a), cRock = new T.Color(0x6e7a6b), tmp = new T.Color();
    for (let i = 0; i < pa.count; i++) {
      const x = pa.getX(i), z = -pa.getY(i), h = height(x, z);
      pa.setZ(i, h);
      const n = noise(x * 1.7, z * 1.7) * 0.5 + 0.5;
      tmp.copy(cB).lerp(cA, n).lerp(cC, Math.max(0, h) * 0.25);
      if (h < -0.6) tmp.lerp(cRock, Math.min(1, -h / 3));
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    tg.setAttribute("color", new BA(col, 3));
    tg.computeVertexNormals();
    const terrain = add(world, tg, std(0xffffff, 0.92, 0, 0, 0, { vertexColors: true }), { r: [-PI / 2, 0, 0], n: "Terrain" });
    terrain.receiveShadow = true;

    /* ---- sky dome ---- */
    const skyTex = canvasTex(T, 8, 256, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0a1a55"); g.addColorStop(0.45, "#2b4fb0"); g.addColorStop(0.78, "#7aa8f0"); g.addColorStop(1, "#cfe4ff"); x.fillStyle = g; x.fillRect(0, 0, w, h); });
    add(world, new T.Sphere(115, 24, 16), new T.Basic({ map: skyTex, side: 1, fog: false, depthWrite: false }), { n: "Sky" });

    /* ---- floating-island cliff skirt + rim rocks ---- */
    const cliff = add(world, new T.Cyl(1, 0.5, 9, 40, 3, true), std(0x6a6258, 0.95, 0.02, 0, 0, { side: 2 }), { p: [0, -5.2, 0], s: [41.5, 1, 22.2], n: "CliffSkirt" });
    const rockMats = [std(0x7c8088, 0.9), std(0x666a72, 0.9), std(0x8a8d93, 0.9)];
    for (let i = 0; i < 70; i++) {
      const a = (i / 70) * PI * 2 + R() * 0.1, r = 0.95 + R() * 0.05, s = 0.8 + R() * 1.0;
      add(world, new T.Dodeca(s, 0), rockMats[i % 3], { p: [Math.cos(a) * 41 * r, -0.6 - R() * 2.2, Math.sin(a) * 22 * r], s: [1.4, 0.9 + R() * 0.7, 1.1], r: [R() * 3, R() * 3, R() * 3] });
    }
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * PI * 2, s = 2.0 + R() * 1.2;
      add(world, new T.Dodeca(s, 0), rockMats[i % 3], { p: [Math.cos(a) * 40.5, -6.2 - R() * 1.5, Math.sin(a) * 21.5], s: [1.3, 1.1, 1.2], r: [R() * 3, R() * 3, R() * 3] });
    }
    // waterfalls over the rim
    const fall = std(0x8fe6ff, 0.12, 0.05, 0x3fb8ff, 0.7, { transparent: true, opacity: 0.72 });
    const foam = std(0xffffff, 0.4, 0, 0xcfefff, 0.5, { transparent: true, opacity: 0.8 });
    const falls = [[0, -21.2, 4.4], [0, 21.2, 4.4], [-30, -15, 3], [30, 15, 3], [32, -14, 2.6], [-32, 14, 2.6], [-12, 21.4, 2.4], [14, -21.4, 2.4]];
    falls.forEach(([x, z, w]) => {
      const out = Math.sign(z) * (Math.abs(z) > 20 ? 1 : 0), outx = Math.abs(z) > 20 ? 0 : Math.sign(x);
      add(world, new T.Box(out ? w : 0.6, 9, out ? 0.7 : w), fall, { p: [x + outx * 0.4, -4.4, z + out * 0.4], n: "Waterfall" });
      for (let k = 0; k < 4; k++) add(world, new T.Sphere(0.55 + k * 0.1, 8, 6), foam, { p: [x + outx * 0.5 + (R() - 0.5) * w * 0.6, -8.6 - R() * 0.8, z + out * 0.5 + (R() - 0.5) * 0.6], s: [1, 0.55, 1] });
    });

    /* ---- main lane (cobblestone) ---- */
    const paveTex = canvasTex(T, 256, 128, (x, w, h) => {
      x.fillStyle = "#c9b68a"; x.fillRect(0, 0, w, h);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
        const ox = r % 2 ? 26 : 0, px = c * 52 + ox - 26, py = r * 32;
        x.fillStyle = ["#d8c79c", "#cdbb8f", "#bfae82", "#d3c295"][(r * 5 + c) % 4]; x.fillRect(px + 2, py + 2, 48, 28);
        x.strokeStyle = "rgba(90,74,46,0.45)"; x.lineWidth = 2; x.strokeRect(px + 2, py + 2, 48, 28);
      }
    }, [14, 2]);
    const lane = add(world, new T.Plane(58, 9.2), std(0xffffff, 0.85, 0.02, 0, 0, { map: paveTex }), { r: [-PI / 2, 0, 0], p: [0, 0.05, 0], n: "MidLane" });
    lane.receiveShadow = true;
    const curb = std(0x8a8f98, 0.85, 0.05), gold = std(0xf5b81c, 0.3, 0.5, 0x5a3c00, 0.6);
    [-4.75, 4.75].forEach((z) => { add(world, new T.Box(58, 0.28, 0.5), curb, { p: [0, 0.14, z] }); add(world, new T.Box(58, 0.05, 0.12), gold, { p: [0, 0.3, z] }); });
    // team-coloured glow strips under the banners
    add(world, new T.Plane(27, 0.22), std(0x2a7bff, 0.3, 0, 0x2a7bff, 0.9), { r: [-PI / 2, 0, 0], p: [-15.5, 0.07, 0] });
    add(world, new T.Plane(27, 0.22), std(0xe8433a, 0.3, 0, 0xe8433a, 0.9), { r: [-PI / 2, 0, 0], p: [15.5, 0.07, 0] });

    // side lanes (scenery): ribbons
    const dirt = std(0xcdb88a, 0.92, 0, 0x3a2c10, 0.25, { side: 2 });
    sideLanes.forEach((L) => {
      const pos = [], idx = [];
      L.forEach((p, i) => {
        const q = L[Math.min(L.length - 1, i + 1)], o = L[Math.max(0, i - 1)];
        let dx = q.x - o.x, dz = q.z - o.z; const m = Math.hypot(dx, dz) || 1; dx /= m; dz /= m;
        const nx = -dz * 1.9, nz = dx * 1.9;
        pos.push(p.x + nx, 0.32, p.z + nz, p.x - nx, 0.32, p.z - nz);
        if (i < L.length - 1) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      });
      const g = new T.Plane(1, 1); // borrow a BufferGeometry instance
      const geo = new (Object.getPrototypeOf(Object.getPrototypeOf(g)).constructor)();
      geo.setAttribute("position", new BA(new Float32Array(pos), 3)); geo.setIndex(idx); geo.computeVertexNormals();
      add(world, geo, dirt, { n: "SideLane" });
    });

    /* ---- river + bridge ---- */
    const water = std(0x2db4ff, 0.14, 0.3, 0x1a78c8, 0.65, { transparent: true, opacity: 0.9 });
    const river = add(world, new T.Plane(4.4, 43), water, { r: [-PI / 2, 0, 0], p: [0, 0.03, 0], n: "River" });
    const bank = std(0x7c8088, 0.9);
    for (let i = 0; i < 46; i++) {
      const z = -21 + i * 0.93, side = i % 2 ? 1 : -1;
      add(world, new T.Dodeca(0.28 + R() * 0.32, 0), bank, { p: [side * (2.35 + R() * 0.4), 0.1, z], s: [1.2, 0.8, 1] });
    }
    for (let i = 0; i < 24; i++) add(world, new T.Box(0.5 + R() * 1.1, 0.02, 0.1), std(0xffffff, 0.5, 0, 0xcfefff, 0.5, { transparent: true, opacity: 0.55 }), { p: [(R() - 0.5) * 3.4, 0.06, -20 + R() * 40] });
    const bridge = grp(world, 0, 0, 0, "Bridge");
    add(bridge, new T.Box(5.4, 0.22, 9.6), std(0xb8a77f, 0.85), { p: [0, 0.01, 0] });
    add(bridge, new T.Plane(5.0, 9.0), std(0xffffff, 0.85, 0, 0, 0, { map: paveTex }), { r: [-PI / 2, 0, 0], p: [0, 0.125, 0] });
    [-4.85, 4.85].forEach((z) => {
      add(bridge, new T.Box(5.6, 0.5, 0.45), curb, { p: [0, 0.35, z] });
      add(bridge, new T.Box(5.65, 0.07, 0.16), gold, { p: [0, 0.62, z] });
      [-2.5, 2.5].forEach((x) => { add(bridge, new T.Box(0.5, 0.9, 0.5), curb, { p: [x, 0.5, z] }); add(bridge, new T.Oct(0.2, 0), std(0x8fe6ff, 0.1, 0.2, 0x45dfff, 1.3), { p: [x, 1.15, z], s: [1, 1.4, 1] }); });
    });

    /* ---- banners with math symbols along the lane ---- */
    const poleMat = std(0x4a3d33, 0.7, 0.2), syms = ["\u03A3", "\u03C0", "\u00F7", "\u00D7", "\u221A", "\u221E", "=", "+"];
    [-22, -17, -12, -7, 7, 12, 17, 22].forEach((x, i) => {
      const blue = x < 0;
      [-5.6, 5.6].forEach((z, zi) => {
        const g = grp(world, x, 0, z);
        add(g, new T.Cyl(0.07, 0.09, 3.1, 6), poleMat, { p: [0, 1.55, 0] });
        add(g, new T.Sphere(0.14, 8, 8), gold, { p: [0, 3.15, 0] });
        const tex = symbolTexture(T, syms[(i + zi * 3) % syms.length], blue ? "#2563eb" : "#c2362f", "#f5b81c", blue ? "#9fe8ff" : "#ffd29a");
        const b = add(g, new T.Plane(0.95, 1.9), new T.Std({ map: tex, roughness: 0.8, side: 2 }), { p: [0.55, 2.1, 0], r: [0, PI / 2, 0] });
        b.name = "Banner";
      });
    });

    /* ---- landmark helpers ---- */
    const stone = std(0x80858d, 0.9), stoneD = std(0x5d626b, 0.9);
    const cry = (color, ei) => std(color, 0.1, 0.2, color, ei || 1.1);
    function crystalCluster(parent, x, z, color, n, sc) {
      for (let i = 0; i < n; i++) {
        const a = R() * PI * 2, d = R() * 0.7 * sc, h = (0.5 + R() * 0.9) * sc;
        const c = add(parent, new T.Oct(0.28 * sc, 0), cry(color, 1.2), { p: [x + Math.cos(a) * d, h * 0.5, z + Math.sin(a) * d], s: [0.6, h / (0.28 * sc) * 0.6, 0.6], r: [(R() - 0.5) * 0.5, R() * 3, (R() - 0.5) * 0.5] });
      }
    }

    // Emerald Golem den (golem stands at z=-8.2)
    const den = grp(world, 0, 0, -12.6, "GolemDen");
    for (let i = 0; i < 9; i++) {
      const a = PI * (0.1 + i / 8 * 0.8), r = 4.6;
      add(den, new T.Dodeca(1.4 + (i % 3) * 0.4, 0), i % 2 ? stone : stoneD, { p: [Math.cos(a) * r - 0, 1.1 + (i % 3) * 0.5, -Math.sin(a) * 1.6 - 1], s: [1.1, 1.3, 1], r: [R() * 3, R() * 3, R() * 3] });
    }
    add(den, new T.Torus(2.5, 0.45, 8, 20, PI), stoneD, { p: [0, 0.2, -2.6], s: [1.4, 1.5, 1] });
    crystalCluster(den, -3.4, 0.4, 0x4cff7a, 5, 1.3); crystalCluster(den, 3.4, 0.4, 0x4cff7a, 5, 1.3);
    add(world, new T.Ring(2.3, 2.7, 40), new T.Basic({ color: 0x4cff7a, transparent: true, opacity: 0.55, side: 2 }), { r: [-PI / 2, 0, 0], p: [0, 0.12, -8.2] });
    add(world, new T.Circle(2.4, 32), std(0x2b4a35, 0.9, 0, 0x14502a, 0.4), { r: [-PI / 2, 0, 0], p: [0, 0.09, -8.2] });

    // Void Crystal in the river (z = 6.8)
    const vc = grp(world, 0, 0, 6.8, "VoidCrystal");
    add(vc, new T.Cyl(2.2, 2.5, 0.35, 8), stone, { p: [0, 0.2, 0] });
    add(vc, new T.Torus(2.0, 0.14, 8, 28), gold, { p: [0, 0.4, 0], r: [PI / 2, 0, 0] });
    const vcr = add(vc, new T.Oct(0.85, 0), cry(0xb06bff, 1.4), { p: [0, 2.0, 0], s: [0.8, 1.9, 0.8], n: "VoidCrystalGem" });
    for (let i = 0; i < 3; i++) { const a = i * 2.1; add(vc, new T.Oct(0.35, 0), cry(0xc79bff, 1.2), { p: [Math.cos(a) * 1.3, 0.9, Math.sin(a) * 1.3], s: [0.7, 1.7, 0.7] }); }
    add(vc, new T.Torus(1.35, 0.05, 8, 40), new T.Basic({ color: 0xd9b8ff, transparent: true, opacity: 0.7 }), { p: [0, 2.0, 0], r: [PI / 2.4, 0, 0], n: "VoidRing" });

    // Summation Arch (\u03A3)
    const sa = grp(world, -12.5, 0, -13.5, "SummationArch");
    [-1.6, 1.6].forEach((x) => add(sa, new T.Box(0.9, 4.2, 1.0), stone, { p: [x, 2.1, 0] }));
    add(sa, new T.Box(4.6, 0.8, 1.1), stoneD, { p: [0, 4.4, 0] });
    add(sa, new T.Plane(2.2, 3.2), new T.Basic({ map: symbolTexture(T, "\u03A3", "#12347a", "#f5b81c", "#9fe8ff"), transparent: true, opacity: 0.92, side: 2 }), { p: [0, 2.0, 0] });
    add(sa, new T.Oct(0.3, 0), cry(0x45dfff, 1.3), { p: [0, 5.2, 0], s: [1, 1.5, 1] });

    // Infinity Tree (\u221E)
    const it = grp(world, 12.5, 0, 14, "InfinityTree");
    add(it, new T.Cyl(0.9, 1.5, 5, 10), std(0x5b4636, 0.9), { p: [0, 2.5, 0] });
    for (let i = 0; i < 5; i++) add(it, new T.Dodeca(2.6 - i * 0.2, 1), std(i % 2 ? 0x2faa5a : 0x7a4ccf, 0.7, 0, i % 2 ? 0x0e3d1f : 0x35157a, 0.45), { p: [Math.cos(i * 1.3) * 1.8, 5.6 + (i % 3) * 0.6, Math.sin(i * 1.3) * 1.8] });
    add(it, new T.Torus(0.9, 0.09, 8, 30), new T.Basic({ color: 0xcfa8ff }), { p: [-0.9, 3.4, 2.4], r: [0, 0, 0] });
    add(it, new T.Torus(0.9, 0.09, 8, 30), new T.Basic({ color: 0xcfa8ff }), { p: [0.9, 3.4, 2.4], r: [0, 0, 0] });

    // Dragon's Crater (scenery) with a sleeping dragon
    const dc = grp(world, -13, 0, 13.5, "DragonCrater");
    add(dc, new T.Cyl(3.8, 4.4, 0.5, 20), std(0x3a2f2d, 0.95), { p: [0, 0.2, 0] });
    add(dc, new T.Circle(3.2, 28), std(0xff6a1a, 0.4, 0, 0xff4a00, 1.0), { r: [-PI / 2, 0, 0], p: [0, 0.47, 0] });
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; add(dc, new T.Dodeca(0.7 + R() * 0.5, 0), i % 2 ? stoneD : stone, { p: [Math.cos(a) * 4.2, 0.6, Math.sin(a) * 4.2], s: [1, 1.3, 1], r: [R() * 3, R() * 3, R() * 3] }); }
    const dragon = grp(dc, 0, 0.7, 0, "Dragon");
    const dr = std(0xd9302a, 0.55, 0.05, 0x400a08, 0.35), dr2 = std(0xff9a2a, 0.5), dgold = std(0xffd24a, 0.4, 0.3);
    add(dragon, new T.Sphere(1.0, 14, 10), dr, { p: [0, 0.7, 0], s: [1.5, 0.9, 1] });
    add(dragon, new T.Sphere(0.55, 12, 10), dr2, { p: [0, 0.55, 0.7], s: [1.2, 0.6, 0.9] });
    add(dragon, new T.Sphere(0.55, 12, 10), dr, { p: [1.5, 0.9, 0.4], s: [1.1, 0.8, 0.9] });
    add(dragon, new T.Cone(0.26, 0.9, 8), dr, { p: [1.95, 0.95, 0.5], r: [0, 0, -PI / 2] });
    [-1, 1].forEach((s) => add(dragon, new T.Cone(0.1, 0.5, 6), dgold, { p: [1.65, 1.35, s * 0.25], r: [0, 0, -0.5] }));
    const wing = new T.Shape(); wing.moveTo(0, 0); wing.lineTo(1.8, 1.5); wing.lineTo(2.9, 0.3); wing.lineTo(2.1, 0.1); wing.lineTo(1.9, -0.5); wing.lineTo(0.9, -0.1); wing.closePath();
    [-1, 1].forEach((s) => add(dragon, new T.Extrude(wing, { depth: 0.06, bevelEnabled: false }), std(0xff7a1a, 0.55, 0, 0x6a1c00, 0.4, { side: 2 }), { p: [-0.1, 1.1, s * 0.9], r: [s < 0 ? 0.5 : -0.5, s < 0 ? -0.5 : 0.5, 0.1], s: [0.8, 0.8, 1] }));
    const tail = new T.Curve([new T.V3(-1.2, 0.5, 0), new T.V3(-2.4, 0.3, 0.6), new T.V3(-3.4, 0.4, -0.2), new T.V3(-4.1, 0.3, 0.7)]);
    add(dragon, new T.Tube(tail, 16, 0.32, 8, false), dr, {});

    /* ---- trees, rocks, bushes, flowers, crystals ---- */
    const keepOut = [[0, -8.2, 4.5], [0, 6.8, 3.6], [-12.5, -13.5, 4], [12.5, 14, 4.5], [-13, 13.5, 6], [0, -12.6, 6], [-24, 0, 6], [24, 0, 6], [-17, 0, 3], [17, 0, 3]];
    const free = (x, z, pad) => {
      if (Math.abs(z) < 7.2 + pad && Math.abs(x) < 36) return false;
      if (Math.abs(x) < 3.6 + pad * 0.3) return false;
      if (distToSide(x, z) < 2.9 + pad) return false;
      for (const k of keepOut) if (Math.hypot(x - k[0], z - k[1]) < k[2] + pad) return false;
      return Math.pow(x / 39.5, 2) + Math.pow(z / 20.2, 2) < 1;
    };
    const trunk = std(0x6a4a33, 0.9), greens = [std(0x1f8a47, 0.8), std(0x2aa655, 0.8), std(0x167a3e, 0.8), std(0x38b05a, 0.8)];
    const pine = [std(0x14653a, 0.85), std(0x1b7a45, 0.85)], purple = [std(0x9a6be0, 0.7, 0, 0x3a1a70, 0.35), std(0xb98cf0, 0.7, 0, 0x4a2a80, 0.3)];
    let placed = 0, tries = 0;
    while (placed < 135 && tries < 2500) {
      tries++;
      const x = (R() - 0.5) * 78, z = (R() - 0.5) * 42;
      if (!free(x, z, 0.4)) continue;
      const g = grp(world, x, Math.max(0, height(x, z)), z), kind = R(), sc = 0.8 + R() * 0.9;
      if (kind < 0.42) { // conifer
        add(g, new T.Cyl(0.16 * sc, 0.24 * sc, 0.9 * sc, 6), trunk, { p: [0, 0.45 * sc, 0] });
        for (let k = 0; k < 4; k++) add(g, new T.Cone((1.25 - k * 0.24) * sc, 1.3 * sc, 8), pine[k % 2], { p: [0, (1.0 + k * 0.8) * sc, 0] });
      } else if (kind < 0.78) { // broadleaf
        add(g, new T.Cyl(0.2 * sc, 0.3 * sc, 1.5 * sc, 7), trunk, { p: [0, 0.75 * sc, 0] });
        const gm = greens[Math.floor(R() * 4)];
        add(g, new T.Dodeca(1.2 * sc, 1), gm, { p: [0, 2.2 * sc, 0] });
        add(g, new T.Dodeca(0.85 * sc, 1), gm, { p: [0.5 * sc, 3.0 * sc, 0.2 * sc] });
        add(g, new T.Dodeca(0.7 * sc, 1), gm, { p: [-0.6 * sc, 2.7 * sc, -0.3 * sc] });
      } else { // purple blossom tree
        add(g, new T.Cyl(0.15 * sc, 0.25 * sc, 1.3 * sc, 6), std(0x5a4040, 0.9), { p: [0, 0.65 * sc, 0] });
        for (let k = 0; k < 4; k++) add(g, new T.Dodeca((0.7 + R() * 0.35) * sc, 1), purple[k % 2], { p: [(R() - 0.5) * 1.1 * sc, (1.8 + R() * 0.9) * sc, (R() - 0.5) * 1.1 * sc] });
      }
      placed++;
    }
    // rocks + boulders
    placed = 0; tries = 0;
    while (placed < 55 && tries < 1500) {
      tries++;
      const x = (R() - 0.5) * 78, z = (R() - 0.5) * 42;
      if (!free(x, z, 0)) continue;
      const s = 0.35 + R() * 0.9;
      add(world, new T.Dodeca(s, 0), rockMats[placed % 3], { p: [x, Math.max(0, height(x, z)) + s * 0.3, z], s: [1.2, 0.8, 1], r: [R() * 3, R() * 3, R() * 3] });
      placed++;
    }
    // bushes + flowers
    const bushM = [std(0x2e9b52, 0.8), std(0x1f7f40, 0.8)], flowerC = [0xff7ad9, 0xffd24a, 0xffffff, 0x9fd8ff];
    placed = 0; tries = 0;
    while (placed < 80 && tries < 2000) {
      tries++;
      const x = (R() - 0.5) * 78, z = (R() - 0.5) * 42;
      if (!free(x, z, -0.8) && !(Math.abs(z) > 5.4 && Math.abs(z) < 7.2 && Math.abs(x) > 4 && Math.abs(x) < 28)) continue;
      const y = Math.max(0, height(x, z)), s = 0.35 + R() * 0.45;
      add(world, new T.Sphere(s, 8, 6), bushM[placed % 2], { p: [x, y + s * 0.5, z], s: [1.2, 0.8, 1] });
      if (placed % 2 === 0) for (let k = 0; k < 3; k++) add(world, new T.Sphere(0.08, 5, 4), new T.Basic({ color: flowerC[(placed + k) % 4] }), { p: [x + (R() - 0.5) * s * 1.6, y + s * 0.9, z + (R() - 0.5) * s * 1.6] });
      placed++;
    }
    // crystal patches (blue side west, red side east, green by the den)
    [[-30, -9, 0x4a9bff], [-29, 10, 0x4a9bff], [-8, -17.5, 0x4a9bff], [30, -9, 0xff5a4a], [29, 10, 0xff5a4a], [9, -17.5, 0xff5a4a], [-6, 16.5, 0xb06bff], [6, 17, 0xb06bff]].forEach(([x, z, c]) => crystalCluster(world, x, z, c, 5, 1.1));
    // torches: stone pillars with flames
    [-26, -10, 10, 26].forEach((x) => [-7.2, 7.2].forEach((z) => {
      add(world, new T.Cyl(0.18, 0.24, 1.4, 6), stoneD, { p: [x, 0.7, z] });
      add(world, new T.Oct(0.22, 0), std(0xffc857, 0.2, 0, 0xffa11a, 1.6), { p: [x, 1.7, z], s: [1, 1.5, 1] });
    }));

    // ---- merge static meshes by material (cuts ~1700 draw calls to a few dozen; important on phones) ----
    try { mergeStatic(T, world, new Set([river, terrain])); } catch (e) { if (window.console) console.warn("arena merge skipped", e); }
    return { river, world, voidGem: vcr };
  };

  /* ================== TOWER (Battlefield_Asset_Sheet) ================== */
  window.buildTowerV2 = function (T, team, helpers) {
    if (!T) return null;
    const { std, add, grp } = kit(T);
    const c = TEAM[team === "blue" ? "blue" : "red"];
    const root = grp(null, 0, 0, 0, "Tower_" + team);
    if (helpers && helpers.ring) helpers.ring(root, c.glow, 1.85);
    const stone = std(0x5b6270, 0.88, 0.08), stoneL = std(0x7a8290, 0.85, 0.08), dark = std(0x2f3541, 0.9, 0.05), gold = std(0xf5b81c, 0.3, 0.5, 0x5a3c00, 0.6);
    const teamM = std(c.main, 0.4, 0.2, c.dark, 0.5), glow = std(c.glow, 0.08, 0.2, c.glow, 1.5);
    // rock base + grass tufts
    for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; add(root, new T.Dodeca(0.55 + (i % 3) * 0.15, 0), i % 2 ? stone : stoneL, { p: [Math.cos(a) * 1.75, 0.3, Math.sin(a) * 1.75], s: [1.1, 0.8, 1], r: [i, i * 2, 0] }); }
    add(root, new T.Cyl(1.6, 1.9, 0.7, 10), stone, { p: [0, 0.35, 0] });
    // tapered body with stone-block bands
    add(root, new T.Cyl(1.1, 1.5, 3.0, 10), stoneL, { p: [0, 2.2, 0] });
    for (let i = 0; i < 4; i++) add(root, new T.Torus(1.18 + (3 - i) * 0.09, 0.05, 6, 24), dark, { p: [0, 1.1 + i * 0.7, 0], r: [PI / 2, 0, 0] });
    // dark lower panel + team banner on the front (+z faces camera/enemy)
    [0, PI].forEach((a) => {
      const b = grp(root, 0, 0, 0); b.rotation.y = a;
      add(b, new T.Box(0.7, 1.6, 0.12), dark, { p: [0, 2.0, 1.32] });
      add(b, new T.Box(0.5, 1.35, 0.06), teamM, { p: [0, 2.0, 1.4] });
      add(b, new T.Oct(0.16, 0), glow, { p: [0, 2.15, 1.45], s: [0.8, 1.5, 0.4] });
    });
    // crown: gold ring, wide cap, crenellations
    add(root, new T.Torus(1.3, 0.12, 8, 24), gold, { p: [0, 3.85, 0], r: [PI / 2, 0, 0] });
    add(root, new T.Cyl(1.5, 1.2, 0.75, 10), stone, { p: [0, 4.25, 0] });
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; add(root, new T.Box(0.5, 0.55, 0.42), stoneL, { p: [Math.cos(a) * 1.35, 4.85, Math.sin(a) * 1.35], r: [0, -a, 0] }); add(root, new T.Box(0.52, 0.1, 0.44), gold, { p: [Math.cos(a) * 1.35, 5.15, Math.sin(a) * 1.35], r: [0, -a, 0] }); }
    // crystal on top
    const orb = add(root, new T.Oct(0.78, 0), glow, { p: [0, 5.55, 0], s: [0.85, 1.55, 0.85], n: "TowerCrystal" });
    add(root, new T.Oct(0.3, 0), glow, { p: [0.75, 5.1, 0.2], s: [0.8, 1.6, 0.8] });
    add(root, new T.Oct(0.26, 0), glow, { p: [-0.7, 5.05, -0.25], s: [0.8, 1.5, 0.8] });
    root.userData.orb = orb;
    return root;
  };

  /* ================== NEXUS ================== */
  window.buildNexusV2 = function (T, team, helpers) {
    if (!T) return null;
    const { std, add, grp } = kit(T);
    const c = TEAM[team === "blue" ? "blue" : "red"];
    const root = grp(null, 0, 0, 0, "Nexus_" + team);
    if (helpers && helpers.ring) helpers.ring(root, c.glow, 2.5);
    const stone = std(0x5b6270, 0.88, 0.08), stoneL = std(0x7a8290, 0.85, 0.08), dark = std(0x2f3541, 0.9, 0.05), gold = std(0xf5b81c, 0.3, 0.5, 0x5a3c00, 0.6);
    const teamM = std(c.main, 0.4, 0.2, c.dark, 0.5), glow = std(c.glow, 0.08, 0.2, c.glow, 1.5);
    for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; add(root, new T.Dodeca(0.7 + (i % 3) * 0.2, 0), i % 2 ? stone : stoneL, { p: [Math.cos(a) * 2.75, 0.35, Math.sin(a) * 2.75], s: [1.1, 0.75, 1], r: [i, i * 2, 0] }); }
    add(root, new T.Cyl(2.4, 2.8, 0.7, 12), stone, { p: [0, 0.35, 0] });
    add(root, new T.Cyl(2.0, 2.3, 0.6, 12), stoneL, { p: [0, 0.95, 0] });
    add(root, new T.Torus(2.05, 0.1, 8, 36), gold, { p: [0, 1.28, 0], r: [PI / 2, 0, 0] });
    add(root, new T.Cyl(1.5, 1.5, 0.15, 24), std(c.glow, 0.15, 0.1, c.glow, 0.6), { p: [0, 1.32, 0] });
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * PI * 2 + 0.3, x = Math.cos(a) * 1.7, z = Math.sin(a) * 1.7;
      const pil = grp(root, x, 0, z); pil.rotation.y = -a;
      add(pil, new T.Box(0.5, 2.3, 0.45), stoneL, { p: [0, 2.4, 0], r: [0, 0, 0] });
      add(pil, new T.Box(0.56, 0.18, 0.5), gold, { p: [0, 3.6, 0] });
      add(pil, new T.Box(0.2, 0.9, 0.05), teamM, { p: [0.0, 2.3, 0.26] });
      add(pil, new T.Oct(0.16, 0), glow, { p: [0, 3.85, 0], s: [1, 1.6, 1] });
    }
    const spire = add(root, new T.Oct(1.05, 0), glow, { p: [0, 3.4, 0], s: [0.9, 2.0, 0.9], n: "NexusCrystal" });
    [[1.2, 2.6, 0.3], [-1.1, 2.5, -0.4], [0.2, 2.4, 1.1]].forEach(([x, y, z]) => add(root, new T.Oct(0.38, 0), glow, { p: [x, y, z], s: [0.8, 1.7, 0.8], r: [0.2, 0, 0.3] }));
    root.userData.spire = spire;
    return root;
  };

  /* ================== LANE MINIONS ================== */
  window.buildMinionV2 = function (T, team, type, helpers) {
    if (!T) return null;
    const { std, add, grp } = kit(T);
    const c = TEAM[team === "blue" ? "blue" : "red"];
    const root = grp(null, 0, 0, 0, "Minion_" + team + "_" + type);
    if (helpers && helpers.ring) helpers.ring(root, c.glow, type === "siege" ? 0.68 : 0.5);
    const teamM = std(c.main, 0.45, 0.2, c.dark, 0.3), steel = std(0xaab2c0, 0.35, 0.6), gold = std(0xf5b81c, 0.3, 0.5, 0x5a3c00, 0.5), glow = std(c.glow, 0.1, 0.2, c.glow, 1.4), skin = std(0xf2c29c, 0.6), dark = std(0x2f3541, 0.7, 0.15);
    if (type === "siege") {
      const wood = std(0x7a5a3a, 0.8, 0.05);
      add(root, new T.Box(0.95, 0.4, 1.3), wood, { p: [0, 0.5, 0] });
      add(root, new T.Box(1.0, 0.14, 1.34), gold, { p: [0, 0.74, 0] });
      [-0.55, 0.55].forEach((x) => [-0.4, 0.4].forEach((z) => { add(root, new T.Cyl(0.3, 0.3, 0.14, 12), std(0x4a3a2c, 0.8), { p: [x, 0.3, z], r: [0, 0, PI / 2] }); add(root, new T.Cyl(0.1, 0.1, 0.18, 8), gold, { p: [x, 0.3, z], r: [0, 0, PI / 2] }); }));
      add(root, new T.Cyl(0.34, 0.42, 1.2, 12), teamM, { p: [0, 1.05, 0.15], r: [PI / 2 - 0.35, 0, 0] });
      add(root, new T.Torus(0.36, 0.06, 6, 14), gold, { p: [0, 1.3, 0.72], r: [PI / 2 - 0.35, 0, 0] });
      add(root, new T.Oct(0.3, 0), glow, { p: [0, 1.55, 0.72], s: [0.8, 1.6, 0.8], r: [0.3, 0, 0] });
    } else if (type === "caster") {
      add(root, new T.Cone(0.48, 1.05, 12), teamM, { p: [0, 0.55, 0] });
      add(root, new T.Torus(0.4, 0.04, 6, 16), gold, { p: [0, 0.2, 0], r: [PI / 2, 0, 0] });
      add(root, new T.Sphere(0.24, 12, 10), skin, { p: [0, 1.15, 0.04] });
      add(root, new T.Cone(0.36, 0.7, 10), teamM, { p: [0, 1.42, -0.06], r: [-0.15, 0, 0] });
      [-0.08, 0.08].forEach((x) => add(root, new T.Sphere(0.035, 6, 6), std(0x0a1224, 0.4), { p: [x, 1.17, 0.24] }));
      add(root, new T.Cyl(0.03, 0.03, 1.4, 6), gold, { p: [0.42, 0.75, 0.15] });
      add(root, new T.Oct(0.16, 0), glow, { p: [0.42, 1.55, 0.15], s: [1, 1.2, 1] });
    } else {
      add(root, new T.Cyl(0.3, 0.36, 0.55, 10), steel, { p: [0, 0.5, 0] });
      add(root, new T.Cyl(0.32, 0.32, 0.16, 10), teamM, { p: [0, 0.78, 0] });
      add(root, new T.Sphere(0.3, 14, 12), steel, { p: [0, 1.12, 0] });
      add(root, new T.Box(0.34, 0.1, 0.12), dark, { p: [0, 1.1, 0.26] });
      add(root, new T.Cone(0.07, 0.4, 6), teamM, { p: [0, 1.5, -0.1], r: [-0.7, 0, 0] });
      add(root, new T.Box(0.07, 0.3, 0.07), teamM, { p: [0, 1.42, -0.1] });
      [-0.16, 0.16].forEach((x) => add(root, new T.Cyl(0.1, 0.12, 0.34, 7), dark, { p: [x, 0.17, 0] }));
      const shield = grp(root, -0.42, 0.62, 0.15);
      add(shield, new T.Cyl(0.34, 0.3, 0.07, 6), teamM, { r: [PI / 2, 0, PI / 2], s: [1, 1, 1.3] });
      add(shield, new T.Oct(0.1, 0), gold, { p: [-0.05, 0, 0], s: [0.5, 1.4, 1] });
      const sw = grp(root, 0.42, 0.7, 0.2); sw.rotation.x = 0.5;
      add(sw, new T.Box(0.06, 0.62, 0.02), steel, { p: [0, 0.3, 0] });
      add(sw, new T.Box(0.22, 0.05, 0.06), gold, { p: [0, 0, 0] });
    }
    return root;
  };

  /* ================== EMERALD GOLEM (crystal golem objective) ================== */
  window.buildGolemV2 = function (T) {
    if (!T) return null;
    const { std, add, grp } = kit(T);
    const root = grp(null, 0, 0, 0, "EmeraldGolem");
    const rock = [std(0x6f767c, 0.92), std(0x585f66, 0.92), std(0x8b9298, 0.9)], moss = std(0x3d7a3a, 0.9), green = std(0x4cff7a, 0.1, 0.2, 0x2bd45a, 1.5);
    const body = grp(root, 0, 0, 0, "Body");
    const part = (p, mat, g, s, parent) => add(parent || body, g, mat, { p, s: s || [1, 1, 1], r: [p[0] * 3, p[1] * 2, p[2]] });
    part([0, 2.0, 0], rock[0], new T.Dodeca(1.2, 0), [1.25, 1.1, 0.95]);
    part([0, 1.15, 0], rock[1], new T.Dodeca(0.9, 0), [1.2, 0.9, 0.9]);
    part([0, 2.45, 0.7], green, new T.Oct(0.38, 0), [0.8, 1.5, 0.5]);
    part([-0.4, 3.15, -0.2], green, new T.Oct(0.42, 0), [0.8, 1.9, 0.8]);
    part([-1.2, 3.1, 0.1], green, new T.Oct(0.36, 0), [0.8, 1.8, 0.8]);
    part([1.25, 3.0, 0.05], green, new T.Oct(0.34, 0), [0.8, 1.8, 0.8]);
    part([0, 1.2, 0.85], green, new T.Oct(0.3, 0), [0.8, 1.4, 0.5]);
    part([0.55, 3.0, -0.3], green, new T.Oct(0.26, 0), [0.8, 1.6, 0.8]);
    for (let i = 0; i < 4; i++) part([(i - 1.5) * 0.45, 2.85, -0.6], moss, new T.Dodeca(0.22, 0), [1.2, 0.5, 1]);
    const head = grp(body, 0, 3.0, 0.1, "Head");
    add(head, new T.Dodeca(0.58, 0), rock[2], { s: [1.1, 0.95, 1] });
    [-0.2, 0.2].forEach((x) => add(head, new T.Sphere(0.09, 8, 8), green, { p: [x, 0.04, 0.5] }));
    add(head, new T.Box(0.34, 0.07, 0.12), std(0x1b2025, 0.8), { p: [0, -0.2, 0.5] });
    const arm = (s, name) => {
      const A = grp(body, s * 1.45, 2.55, 0, name);
      add(A, new T.Dodeca(0.62, 0), rock[0], { s: [1, 0.9, 1] });
      add(A, new T.Oct(0.22, 0), green, { p: [s * 0.3, 0.45, 0.1], s: [0.8, 1.6, 0.8] });
      add(A, new T.Dodeca(0.5, 0), rock[1], { p: [s * 0.15, -0.95, 0.1], s: [0.9, 1.3, 0.9] });
      add(A, new T.Dodeca(0.68, 0), rock[2], { p: [s * 0.2, -1.8, 0.2], s: [1.05, 0.9, 1.05] });
      return A;
    };
    const aL = arm(-1, "Arm_L"), aR = arm(1, "Arm_R");
    const leg = (s, name) => {
      const L = grp(body, s * 0.62, 1.0, 0, name);
      add(L, new T.Dodeca(0.5, 0), rock[1], { p: [0, -0.35, 0], s: [1, 1.5, 1] });
      add(L, new T.Dodeca(0.55, 0), rock[0], { p: [0, -0.95, 0.12], s: [1.2, 0.7, 1.4] });
      return L;
    };
    const lL = leg(-1, "Leg_L"), lR = leg(1, "Leg_R");
    root.scale.setScalar(1.05);
    root.userData = { body, leftLeg: lL, rightLeg: lR, leftArm: aL, rightArm: aR };
    return root;
  };
})();
