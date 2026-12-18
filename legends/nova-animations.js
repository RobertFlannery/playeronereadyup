/* Math Legends — Nova animation clip definitions (rigid-hierarchy node animation).
 * Used by tools/export_nova.html to bake the clips into Nova.glb.
 * Rotations are Euler XYZ radians on the named nodes of buildNovaModel():
 *   Body, Head, Arm_L, Arm_R, Leg_L, Leg_R, Weapon, Cape, plus Nova (root).
 * Arm/leg rotation.x < 0 swings the limb forward (+Z), as in the game's Oa() animator.
 * Weapon rest rotation is x = 0.34*PI (blade forward-up). Poses are DELTAS from rest.
 */
(function () {
  const PI = Math.PI;
  const sm = (x) => x * x * (3 - 2 * x);
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  // keyframe sampler: keys = [[t, value], ...] smoothstep between keys
  function key(t, keys) {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) {
      if (t <= keys[i][0]) {
        const a = keys[i - 1], b = keys[i];
        return a[1] + (b[1] - a[1]) * sm((t - a[0]) / (b[0] - a[0]));
      }
    }
    return keys[keys.length - 1][1];
  }
  const R = (x, y, z) => ({ r: [x || 0, y || 0, z || 0] });
  const P = (x, y, z) => ({ p: [x || 0, y || 0, z || 0] });
  const both = (a, b) => Object.assign({}, a, b);

  const clips = [];
  const clip = (name, duration, loop, pose) => clips.push({ name, duration, loop, pose });

  clip("Idle", 2.4, true, (t, d) => {
    const s = Math.sin((t / d) * PI * 2);
    return {
      Body: P(0, s * 0.02, 0), Head: R(s * 0.02, 0, 0), Arm_L: R(0.08 + s * 0.03, 0, -0.04), Arm_R: R(-0.25 + s * 0.03, 0, 0.05),
      Weapon: R(s * 0.03, 0, 0), Cape: R(0.05 + s * 0.04, 0, 0)
    };
  });
  const gait = (amp, bob, lean, period) => (t, d) => {
    const a = (t / d) * PI * 2;
    const s = Math.sin(a), c = Math.cos(a * 2);
    return {
      Leg_L: R(s * amp), Leg_R: R(-s * amp), Arm_L: R(-s * amp * 0.7), Arm_R: R(-0.35 + s * amp * 0.5),
      Body: both(P(0, Math.abs(Math.sin(a)) * bob, 0), R(lean, s * 0.06, 0)), Head: R(-lean * 0.6, -s * 0.05, 0),
      Cape: R(0.2 + c * 0.05 + lean, 0, 0), Weapon: R(0.1 * s, 0, 0)
    };
  };
  clip("Walk", 1.0, true, gait(0.55, 0.05, 0.04));
  clip("Run", 0.62, true, gait(0.95, 0.09, 0.2));
  clip("Turn", 0.6, false, (t, d) => {
    const k = clamp01(t / d);
    return { Nova: R(0, sm(k) * PI, 0), Body: R(0, 0, Math.sin(k * PI) * 0.1), Cape: R(0.15 * Math.sin(k * PI), 0, 0) };
  });
  // Basic attack: wind-up behind, slash across the front
  clip("Attack_Basic", 0.5, false, (t) => ({
    Arm_R: R(key(t, [[0, -0.25], [0.12, 0.9], [0.26, -2.0], [0.5, -0.25]])),
    Body: R(key(t, [[0, 0], [0.12, -0.1], [0.26, 0.18], [0.5, 0]]), key(t, [[0, 0], [0.12, 0.35], [0.26, -0.4], [0.5, 0]]), 0),
    Leg_L: R(key(t, [[0, 0], [0.26, -0.4], [0.5, 0]])), Leg_R: R(key(t, [[0, 0], [0.26, 0.3], [0.5, 0]])),
    Arm_L: R(key(t, [[0, 0.08], [0.26, 0.5], [0.5, 0.08]])), Cape: R(key(t, [[0, 0.05], [0.26, 0.4], [0.5, 0.05]]))
  }));
  // Q — Equation Strike: raised overhead precise strike
  clip("Ability_EquationStrike", 0.9, false, (t) => ({
    Arm_R: R(key(t, [[0, -0.25], [0.3, -2.2], [0.45, -2.2], [0.6, -1.0], [0.9, -0.25]])),
    Weapon: R(key(t, [[0, 0], [0.3, 0.3], [0.45, 0.3], [0.6, -1.0], [0.9, 0]])),
    Arm_L: R(key(t, [[0, 0.08], [0.3, -1.4], [0.6, 0.3], [0.9, 0.08]])),
    Body: R(key(t, [[0, 0], [0.3, -0.18], [0.6, 0.28], [0.9, 0]])), Head: R(key(t, [[0, 0], [0.3, -0.2], [0.6, 0.1], [0.9, 0]])),
    Leg_L: R(key(t, [[0, 0], [0.6, -0.5], [0.9, 0]])), Leg_R: R(key(t, [[0, 0], [0.6, 0.45], [0.9, 0]])), Cape: R(key(t, [[0, 0.05], [0.6, 0.5], [0.9, 0.05]]))
  }));
  // W — Number Shield: guard stance, both arms cross the chest
  clip("Ability_NumberShield", 1.0, false, (t) => ({
    Arm_L: R(key(t, [[0, 0.08], [0.25, -1.5], [0.75, -1.5], [1, 0.08]]), 0, key(t, [[0, -0.04], [0.25, 0.7], [0.75, 0.7], [1, -0.04]])),
    Arm_R: R(key(t, [[0, -0.25], [0.25, -1.4], [0.75, -1.4], [1, -0.25]]), 0, key(t, [[0, 0.05], [0.25, -0.5], [0.75, -0.5], [1, 0.05]])),
    Body: P(0, key(t, [[0, 0], [0.25, -0.06], [0.75, -0.06], [1, 0]]), 0), Leg_L: R(key(t, [[0, 0], [0.25, -0.2], [1, 0]])), Leg_R: R(key(t, [[0, 0], [0.25, 0.3], [1, 0]]))
  }));
  // E/R — Factor Dash: low lunge forward, travelling 3 units
  clip("Ability_FactorDash", 0.7, false, (t) => ({
    Nova: P(0, 0, key(t, [[0, 0], [0.12, 0], [0.45, 3], [0.7, 3]])),
    Body: both(P(0, key(t, [[0, 0], [0.2, -0.12], [0.6, -0.12], [0.7, 0]]), 0), R(key(t, [[0, 0], [0.2, 0.45], [0.6, 0.45], [0.7, 0]]))),
    Arm_R: R(key(t, [[0, -0.25], [0.2, -1.55], [0.6, -1.55], [0.7, -0.25]])), Arm_L: R(key(t, [[0, 0.08], [0.2, 1.0], [0.6, 1.0], [0.7, 0.08]])),
    Leg_L: R(key(t, [[0, 0], [0.2, -0.9], [0.6, -0.9], [0.7, 0]])), Leg_R: R(key(t, [[0, 0], [0.2, 0.9], [0.6, 0.9], [0.7, 0]])), Cape: R(key(t, [[0, 0.05], [0.2, 0.9], [0.6, 0.9], [0.7, 0.05]]))
  }));
  // R — Prime Impact: leap and slam, stun shockwave
  clip("Ability_PrimeImpact", 1.2, false, (t) => ({
    Body: P(0, key(t, [[0, 0], [0.25, -0.1], [0.5, 0.7], [0.7, 0], [1.2, 0]]), 0),
    Arm_R: R(key(t, [[0, -0.25], [0.25, 0.6], [0.5, -2.3], [0.7, -1.0], [1.2, -0.25]])), Weapon: R(key(t, [[0, 0], [0.5, 0.2], [0.7, -1.7], [1.2, 0]])), Arm_L: R(key(t, [[0, 0.08], [0.5, -2.2], [0.7, -0.4], [1.2, 0.08]])),
    Leg_L: R(key(t, [[0, 0], [0.25, 0.3], [0.5, -0.5], [0.7, 0.3], [1.2, 0]])), Leg_R: R(key(t, [[0, 0], [0.25, 0.3], [0.5, 0.4], [0.7, -0.2], [1.2, 0]])),
    Head: R(key(t, [[0, 0], [0.5, -0.25], [0.7, 0.2], [1.2, 0]])), Cape: R(key(t, [[0, 0.05], [0.5, 0.9], [0.7, -0.2], [1.2, 0.05]]))
  }));
  clip("Hit_React", 0.4, false, (t) => ({
    Body: both(P(0, 0, key(t, [[0, 0], [0.1, -0.14], [0.4, 0]])), R(key(t, [[0, 0], [0.1, -0.3], [0.4, 0]]))),
    Head: R(key(t, [[0, 0], [0.1, 0.4], [0.4, 0]])), Arm_L: R(key(t, [[0, 0.08], [0.1, 0.7], [0.4, 0.08]])), Arm_R: R(key(t, [[0, -0.25], [0.1, 0.5], [0.4, -0.25]])), Cape: R(key(t, [[0, 0.05], [0.1, 0.6], [0.4, 0.05]]))
  }));
  // Defeat (non-graphic): drops to one knee, bows head, then sits back and the sword rests
  clip("Defeat", 1.6, false, (t) => ({
    Nova: P(0, 0, key(t, [[0, 0], [1.2, -0.25]])),
    Body: both(P(0, key(t, [[0, 0], [0.5, -0.3], [1.2, -0.42]]), 0), R(key(t, [[0, 0], [0.6, 0.45], [1.2, 0.6]]))),
    Head: R(key(t, [[0, 0], [0.6, 0.5], [1.2, 0.6]])), Leg_L: R(key(t, [[0, 0], [0.5, -1.2], [1.2, -1.55]])), Leg_R: R(key(t, [[0, 0], [0.5, 0.8], [1.2, 1.1]])),
    Arm_R: R(key(t, [[0, -0.25], [0.6, 0.4], [1.2, 0.7]])), Arm_L: R(key(t, [[0, 0.08], [0.6, 0.5], [1.2, 0.6]])), Cape: R(key(t, [[0, 0.05], [1.2, 0.35]]))
  }));
  // Return to base: sheathes the sword upward, glows, and rises into a beam
  clip("Recall", 2.0, false, (t) => ({
    Arm_R: R(key(t, [[0, -0.25], [0.5, -1.4], [2, -1.4]])), Arm_L: R(key(t, [[0, 0.08], [0.5, -0.5], [2, -0.5]]), 0, key(t, [[0, -0.04], [0.5, -0.5], [2, -0.5]])),
    Body: P(0, key(t, [[0, 0], [0.8, 0], [2.0, 0.5]]), 0), Head: R(key(t, [[0, 0], [0.5, -0.35], [2, -0.35]])), Cape: R(key(t, [[0, 0.05], [2, 0.2]]))
  }));
  clip("Victory", 1.8, true, (t, d) => {
    const s = Math.sin((t / d) * PI * 2);
    return {
      Arm_R: R(-1.4 + s * 0.12, 0, -0.2), Arm_L: R(-0.3, 0, 0.6 + s * 0.1), Body: P(0, Math.abs(s) * 0.12, 0),
      Head: R(-0.15, s * 0.1, 0), Leg_L: R(-0.1), Leg_R: R(0.15), Cape: R(0.18 + s * 0.08, 0, 0)
    };
  });

  window.NOVA_CLIPS = clips;
  window.NOVA_REST = { Weapon: { r: [PI * 0.34, 0, 0] } };
})();
