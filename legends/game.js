/* Math Legends — Data-Driven 3D MOBA Practice Controller */
(function () {
  "use strict";

  const Core = window.MathLegendsCore;
  const { CHAMPIONS, Arena3D, ChampionPreview3D } = window.MathLegends3D;
  const $ = (id) => document.getElementById(id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  const RULES = Core.BALANCE_DATA.global_rules;
  const STORAGE_KEY = "math_legends_save_v3";
  const CHAMP_ORDER = ["nova", "cipher", "rumble", "quill", "blaze", "frost"];

  let audioCtx = null;
  function playSfx(kind) {
    if (!settings.sound) return;
    try {
      if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain); gain.connect(audioCtx.destination);
      if (kind === "atk") {
        osc.type = "triangle"; osc.frequency.setValueAtTime(340, now); osc.frequency.exponentialRampToValueAtTime(140, now + 0.1);
        gain.gain.setValueAtTime(0.11, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        osc.start(now); osc.stop(now + 0.11);
      } else if (kind === "spell") {
        osc.type = "sine"; osc.frequency.setValueAtTime(520, now); osc.frequency.exponentialRampToValueAtTime(980, now + 0.24);
        gain.gain.setValueAtTime(0.14, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now); osc.stop(now + 0.26);
      } else if (kind === "ok") {
        osc.type = "sine"; osc.frequency.setValueAtTime(587, now); osc.frequency.setValueAtTime(880, now + 0.08);
        gain.gain.setValueAtTime(0.13, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.22);
      } else if (kind === "bad") {
        osc.type = "sawtooth"; osc.frequency.setValueAtTime(220, now); osc.frequency.linearRampToValueAtTime(150, now + 0.18);
        gain.gain.setValueAtTime(0.08, now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
      } else if (kind === "win") {
        [523, 659, 784, 1046].forEach((freq, i) => {
          const o = audioCtx.createOscillator(), g = audioCtx.createGain();
          o.type = "triangle"; o.frequency.setValueAtTime(freq, now + i * 0.09);
          g.gain.setValueAtTime(0.13, now + i * 0.09); g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.24);
          o.connect(g); g.connect(audioCtx.destination); o.start(now + i * 0.09); o.stop(now + i * 0.09 + 0.25);
        });
      }
    } catch (_) {}
  }

  function loadSave() {
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return JSON.parse(raw); } catch (_) {}
    return { xp: 0, coins: 0, wins: 0, level: 1, totalAnswered: 0, totalCorrect: 0, streak: 0, bestStreak: 0 };
  }
  function writeSave() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); } catch (_) {}
  }

  let profile = loadSave();
  let settings = { sound: true, explain: true, largeText: false, reducedMotion: false, difficulty: "challenger" };
  let selectedChamp = "nova";
  let activePackName = "Ian's Added 4th-Grade Pack";
  let questions = Core.IAN_4TH_GRADE_PACK.slice();
  let qIndex = 0;

  async function tryLoadJsonPack(url, fallback) {
    try {
      const res = await fetch(url);
      if (!res.ok) return fallback;
      const data = await res.json();
      const v = Core.validateQuestionPack(data);
      return v.ok ? v.questions : fallback;
    } catch (_) { return fallback; }
  }

  const input = Core.createInputState();
  let preview3d = null;
  let arena3d = null;
  let mode = "select";
  let paused = false;
  let quizOpen = false;
  let shopOpen = false;
  let matchEnded = false;
  let pendingQuizOutcome = null;
  let state = null;
  let lastTime = 0;
  let nextMinionId = 1;

  // Per MASTER_BALANCE_NOTES: bots do NOT get secret damage/HP multipliers; difficulty adjusts reaction/decision timing only!
  function botReactionFactor() {
    if (settings.difficulty === "explorer") return 1.45;
    if (settings.difficulty === "legend") return 0.85;
    return 1.1;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }

  function updateHeaderStats() {
    profile.level = Core.computeLevel(profile.xp);
    $("statLevel").textContent = profile.level;
    $("statXp").textContent = profile.xp;
    $("statCoins").textContent = state && mode === "battle" ? Math.floor(state.gold) : profile.coins;
    $("statFocus").textContent = state && mode === "battle" ? state.player.focusStacks + "/3" : "0/3";
    $("statWins").textContent = profile.wins;
    $("statStreak").textContent = profile.streak || 0;
    const acc = profile.totalAnswered ? Math.round((profile.totalCorrect / profile.totalAnswered) * 100) : 100;
    $("statAcc").textContent = acc + "%";
  }

  function renderChampionCards() {
    const wrap = $("champCards");
    wrap.innerHTML = "";
    CHAMP_ORDER.forEach((id) => {
      const c = CHAMPIONS[id];
      const bal = Core.getChampionBalance(id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "champ-card" + (id === selectedChamp ? " selected" : "");
      btn.dataset.champ = id;
      btn.innerHTML =
        '<img src="assets/champions/' + id + '/portrait.webp" alt="' + c.name + '">' +
        '<div><div class="champ-name">' + c.name.toUpperCase() + '</div>' +
        '<span class="champ-badge" style="background:' + c.roleColor + '">' + (bal.role || c.role).toUpperCase() + '</span></div>';
      btn.onclick = () => selectChampion(id);
      wrap.appendChild(btn);
    });
  }

  function selectChampion(id) {
    selectedChamp = id;
    const c = CHAMPIONS[id];
    const bal = Core.getChampionBalance(id);
    document.querySelectorAll(".champ-card").forEach((el) => {
      el.classList.toggle("selected", el.dataset.champ === id);
    });
    $("prevName").textContent = bal.name.toUpperCase();
    $("prevRole").textContent = bal.role.toUpperCase();
    $("prevTitle").textContent = bal.title + " · " + c.weapon;
    $("prevDesc").textContent = "Passive (" + bal.passive.name + "): " + bal.passive.effect;
    $("prevHp").textContent = bal.base.hp;
    $("prevAtk").textContent = bal.base.attack_damage;
    $("prevDef").textContent = bal.base.armor + " / " + bal.base.magic_resist;
    $("officialSplash").src = "assets/champions/" + id + "/splash.webp";
    $("prevAbilities").innerHTML = (bal.abilities || []).map((ab, idx) =>
      '<div class="ability-chip' + (idx === 0 ? ' sig' : '') + '"><b>' + ab.slot + ': ' + ab.name + '</b><span>CD ' + ab.cooldown + 's · ' + ab.cost + ' MP</span></div>'
    ).join("");
    if (preview3d) preview3d.setChampion(id);
  }

  function setPreviewMode(view) {
    document.querySelectorAll(".view-tab").forEach((b) => b.classList.toggle("active", b.dataset.view === view));
    const isArt = view === "art";
    $("previewCanvas").classList.toggle("hidden", isArt);
    $("officialSplash").classList.toggle("hidden", !isArt);
    if (!isArt && preview3d) preview3d.setViewMode(view);
  }

  function setPackStatus(name, count) {
    activePackName = name;
    $("packStatus").textContent = "Active: " + name + " (" + count + " questions)";
    $("battlePackName").textContent = name + " (" + count + " questions)";
    $("packError").classList.add("hidden");
  }

  function shuffleQuestions(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function syncPackButtons(kind) {
    ["packBtnIan", "battlePackIan"].forEach((id) => { const el = $(id); if (el) el.classList.toggle("active", kind === "ian"); });
    ["packBtnSean", "battlePackSean"].forEach((id) => { const el = $(id); if (el) el.classList.toggle("active", kind === "sean"); });
    ["packBtnSample", "battlePackSample"].forEach((id) => { const el = $(id); if (el) el.classList.toggle("active", kind === "sample"); });
  }

  async function selectBuiltInPack(kind) {
    syncPackButtons(kind);
    if (kind === "ian") {
      const loaded = await tryLoadJsonPack("packs/ian-4th-grade-division.json", Core.IAN_4TH_GRADE_PACK.slice());
      questions = shuffleQuestions(loaded);
      qIndex = 0;
      setPackStatus("Ian's 4th-Grade Pack", questions.length);
      if (mode === "battle") setBanner("Switched to Ian's 4th-Grade Pack (" + questions.length + " questions)!");
    } else if (kind === "sean") {
      const loaded = await tryLoadJsonPack("packs/sean-module-5-rational-numbers.json", Core.SEAN_MODULE_5_PACK.slice());
      questions = shuffleQuestions(loaded);
      qIndex = 0;
      setPackStatus("Sean's Module 5 Pack", questions.length);
      if (mode === "battle") setBanner("Switched to Sean's Module 5 Pack (" + questions.length + " questions)!");
    } else {
      questions = await tryLoadJsonPack("packs/math-questions.json", Core.SAMPLE_PACK.slice());
      qIndex = 0;
      setPackStatus("Alpha 1 Placeholder Sample", questions.length);
      if (mode === "battle") setBanner("Switched to Alpha 1 Placeholder Sample (" + questions.length + " questions)!");
    }
  }

  function handleFileImport(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || "");
        const isCsv = file.name.toLowerCase().endsWith(".csv") || (!text.trim().startsWith("[") && !text.trim().startsWith("{"));
        const parsed = isCsv ? Core.parseCsv(text) : JSON.parse(text);
        const res = Core.validateQuestionPack(parsed);
        if (!res.ok) {
          $("packError").textContent = "Invalid curriculum file: " + res.error;
          $("packError").classList.remove("hidden");
          return;
        }
        questions = res.questions;
        qIndex = 0;
        syncPackButtons(null);
        setPackStatus(file.name, questions.length);
        if (mode === "battle") setBanner("Imported " + questions.length + " curriculum questions from " + file.name + "!");
      } catch (err) {
        $("packError").textContent = "Could not parse file: " + err.message;
        $("packError").classList.remove("hidden");
      }
    };
    reader.readAsText(file);
  }

  function makeCombatant(champId, startX, facingX) {
    const c = CHAMPIONS[champId];
    const bal = Core.getChampionBalance(champId);
    const wts = Core.getChampionWeights(champId);
    return {
      id: champId, name: bal.name, cfg: c, bal: bal, weights: wts,
      x: startX, z: 0, facingX: facingX, facingZ: 0,
      hp: bal.base.hp, maxHp: bal.base.hp,
      mana: bal.base.mana, maxMana: bal.base.mana,
      ad: bal.base.attack_damage, bonusAd: 0, ap: bal.base.ability_power || 0,
      armor: bal.base.armor, mr: bal.base.magic_resist,
      moveSpeed: bal.base.move_speed, atkRange: Math.min(8.5, Math.max(2.6, bal.base.attack_range)),
      atkInterval: 1 / (bal.base.attack_speed || 0.65),
      shield: 0, focusStacks: 0, focusTimer: 0, buffTimer: 0, slowTimer: 0,
      atkCd: 0, qCd: 0, wCd: 0, atkAnim: 0, alive: true, respawn: 0, moving: false,
      items: []
    };
  }

  function initMatch() {
    const enemyPool = CHAMP_ORDER.filter((id) => id !== selectedChamp);
    const enemyId = enemyPool[Math.floor(Math.random() * enemyPool.length)];
    const p = makeCombatant(selectedChamp, -12, 1);
    const e = makeCombatant(enemyId, 12, -1);

    state = {
      time: 0,
      gold: RULES.gold_start || 500,
      waveTimer: 1.5,
      waveCount: 0,
      minionsDefeated: 0,
      matchAnswered: 0,
      matchCorrect: 0,
      missed: [],
      floatTexts: [],
      minions: [],
      blueTower: { x: -17, z: 0, hp: RULES.tower_health, maxHp: RULES.tower_health, armor: RULES.tower_armor, dmg: RULES.tower_damage_per_shot, interval: RULES.tower_attack_interval, cd: 0, range: 7.2 },
      redTower: { x: 17, z: 0, hp: RULES.tower_health, maxHp: RULES.tower_health, armor: RULES.tower_armor, dmg: RULES.tower_damage_per_shot, interval: RULES.tower_attack_interval, cd: 0, range: 7.2 },
      golem: { x: 0, z: -8.2, hp: RULES.jungle_monster_health_large || 1800, maxHp: RULES.jungle_monster_health_large || 1800, armor: 30, alive: true, respawn: 0, cd: 0 },
      player: p,
      enemy: e
    };

    paused = false; quizOpen = false; shopOpen = false; matchEnded = false;
    input.clearAll();

    const qAb = p.bal.abilities[0], wAb = p.bal.abilities[1];
    $("hudPortrait").src = "assets/champions/" + p.id + "/portrait.webp";
    $("hudMiniName").textContent = p.name.toUpperCase() + " · Lv " + profile.level;
    $("hudChampTitle").textContent = "🛡 " + p.name + " · " + p.bal.title;
    $("qBtnLabel").textContent = qAb ? qAb.name : p.cfg.abilityName;
    $("wBtnLabel").textContent = wAb ? wAb.name : "Defense";
    $("ownedItemsText").textContent = "None yet (open Shop)";
    setBanner("Push with your minions and destroy the Enemy Tower!");

    if (!arena3d) arena3d = new Arena3D($("arena3d"), $("arenaOverlay"));
    arena3d.setChampions(p.id, e.id);
    arena3d.resize();
    spawnWave();
    syncBattleHud();
    updateHeaderStats();
  }

  function addFloatText(x, y, z, text, color) {
    state.floatTexts.push({ x, y, z, text, color, life: 1.0 });
  }
  function setBanner(msg) { $("hudBanner").textContent = msg; }

  function spawnWave() {
    state.waveCount++;
    const hasSiege = state.waveCount % (RULES.minion_wave_count.siege_every_n_waves || 3) === 0;
    const specs = [
      { kind: "melee", z: -1.5, hp: RULES.minion_health_melee, atk: RULES.minion_damage_melee, range: 2.0, gold: RULES.minion_gold_melee },
      { kind: "melee", z: 1.5, hp: RULES.minion_health_melee, atk: RULES.minion_damage_melee, range: 2.0, gold: RULES.minion_gold_melee },
      { kind: "caster", z: 0, hp: RULES.minion_health_ranged, atk: RULES.minion_damage_ranged, range: 4.5, gold: RULES.minion_gold_ranged }
    ];
    if (hasSiege) specs.push({ kind: "siege", z: 0.4, hp: RULES.minion_health_siege, atk: RULES.minion_damage_siege, range: 5.2, gold: RULES.minion_gold_siege });

    specs.forEach((sp, i) => {
      state.minions.push({ id: nextMinionId++, team: "blue", kind: sp.kind, x: -20.5 - i * 0.9, z: sp.z, hp: sp.hp, maxHp: sp.hp, atk: sp.atk, range: sp.range, gold: sp.gold, cd: 0 });
      state.minions.push({ id: nextMinionId++, team: "red", kind: sp.kind, x: 20.5 + i * 0.9, z: -sp.z, hp: sp.hp, maxHp: sp.hp, atk: sp.atk, range: sp.range, gold: sp.gold, cd: 0 });
    });
  }

  function applyDamageToChamp(target, rawDmg, dmgType) {
    if (!target.alive) return;
    const res = dmgType === "magic" ? target.mr : target.armor;
    const eff = Core.computeEffectiveDamage(rawDmg, res);
    let rem = eff;
    if (target.shield > 0) {
      const abs = Math.min(target.shield, rem);
      target.shield -= abs;
      rem -= abs;
    }
    if (rem > 0) {
      target.hp = Math.max(0, target.hp - rem);
      addFloatText(target.x, 2.35, target.z, "-" + Math.round(rem), target === state.player ? "#ED634B" : "#FFC857");
    }
    if (target.hp <= 0) {
      target.alive = false;
      target.respawn = RULES.respawn_seconds_by_level[Math.min(profile.level - 1, 9)] || 8;
      if (target === state.player) {
        setBanner(target.name + " fell! Respawning at your Nexus in " + target.respawn + "s…");
      } else {
        state.gold += RULES.kill_gold_base || 180;
        profile.xp += 30;
        writeSave();
        setBanner("Enemy " + target.name + " defeated! +" + (RULES.kill_gold_base || 180) + "g!");
      }
    }
  }

  function findPlayerTarget(maxRange) {
    const p = state.player;
    if (state.enemy.alive && dist(p, state.enemy) <= maxRange) return { type: "enemy", obj: state.enemy };
    if (state.golem.alive && dist(p, state.golem) <= maxRange) return { type: "golem", obj: state.golem };
    let best = null, minD = maxRange;
    for (const m of state.minions) {
      if (m.team === "red") {
        const d = dist(p, m);
        if (d <= minD) { minD = d; best = { type: "minion", obj: m }; }
      }
    }
    if (best) return best;
    if (state.redTower.hp > 0 && dist(p, state.redTower) <= maxRange + 1.5) return { type: "tower", obj: state.redTower };
    return null;
  }

  function hitTargetFromPlayer(target, rawDmg, dmgType, colorHex, isAbility) {
    const p = state.player;
    let dmg = isAbility ? Core.applyMathFocusMultiplier(rawDmg, p.focusStacks) : rawDmg;
    if (p.buffTimer > 0) dmg *= 1.25;
    arena3d.spawnVfx("bolt", p, target.obj, colorHex);

    if (target.type === "enemy") {
      applyDamageToChamp(state.enemy, dmg, dmgType);
      if (isAbility && p.id === "frost") state.enemy.slowTimer = 2.0; // capped at 2.0s global CC rule
    } else if (target.type === "minion") {
      target.obj.hp -= dmg;
      addFloatText(target.obj.x, 1.5, target.obj.z, "-" + Math.round(dmg), "#FFC857");
      if (target.obj.hp <= 0) {
        state.minionsDefeated++;
        state.gold += target.obj.gold || 20;
      }
    } else if (target.type === "golem") {
      const eff = Core.computeEffectiveDamage(dmg, state.golem.armor);
      state.golem.hp = Math.max(0, state.golem.hp - eff);
      addFloatText(state.golem.x, 2.8, state.golem.z, "-" + Math.round(eff), "#55F09E");
      if (state.golem.hp <= 0) {
        state.golem.alive = false;
        state.golem.respawn = 45;
        p.buffTimer = 45;
        state.gold += 80;
        profile.xp += 40;
        writeSave();
        arena3d.spawnVfx("nova", state.golem, state.golem, 0x36b875);
        setBanner("EMERALD GOLEM DEFEATED! +80g & +25% Power Buff!");
      }
    } else if (target.type === "tower") {
      const eff = Core.computeEffectiveDamage(dmg, state.redTower.armor);
      state.redTower.hp = Math.max(0, state.redTower.hp - eff);
      addFloatText(17, 4.5, 0, "-" + Math.round(eff), "#FFC857");
      if (state.redTower.hp <= 0) endMatch(true);
    }
  }

  function doBasicAttack() {
    if (mode !== "battle" || paused || quizOpen || shopOpen || matchEnded || !state.player.alive) return;
    const p = state.player;
    if (p.atkCd > 0) return;
    const target = findPlayerTarget(p.atkRange);
    p.atkCd = p.atkInterval;
    p.atkAnim = 0.35;
    playSfx("atk");
    if (!target) { setBanner("Move closer to an enemy minion, Golem, rival, or tower to attack!"); return; }
    p.facingX = target.obj.x - p.x; p.facingZ = target.obj.z - p.z;
    hitTargetFromPlayer(target, p.ad + p.bonusAd, "physical", p.cfg.colors.glow, false);
  }

  function doWAbility() {
    if (mode !== "battle" || paused || quizOpen || shopOpen || matchEnded || !state.player.alive) return;
    const p = state.player;
    const wAb = p.bal.abilities[1];
    const wWt = p.weights[1];
    if (!wAb) return;
    if (p.wCd > 0) { setBanner(wAb.name + " ready in " + Math.ceil(p.wCd) + "s!"); return; }
    if (p.mana < wAb.cost) { setBanner("Need " + wAb.cost + " Mana for " + wAb.name + "!"); return; }
    p.mana -= wAb.cost;
    p.wCd = wAb.cooldown;
    playSfx("spell");
    const shieldBase = (wWt && wWt.shield_base_by_rank && wWt.shield_base_by_rank[0]) || 0;
    const dmgBase = (wWt && wWt.base_damage_by_rank && wWt.base_damage_by_rank[0]) || 0;
    if (shieldBase > 0 || wAb.type === "shield" || wAb.type === "team_shield") {
      p.shield = Math.min(350, p.shield + (shieldBase || 100));
      arena3d.spawnVfx("shield", p, p, 0xffc857);
      setBanner("🛡 Cast " + wAb.name + " (+" + (shieldBase || 100) + " Shield)!");
    } else {
      arena3d.spawnVfx("nova", p, p, p.cfg.colors.glow);
      const target = findPlayerTarget(Math.max(5.5, wAb.range || 6));
      if (target) {
        hitTargetFromPlayer(target, (dmgBase || 65) + p.ap * 0.4 + p.bonusAd * 0.5, (wWt && wWt.damage_type) || "magic", p.cfg.colors.glow, true);
      }
      setBanner("✨ Cast " + wAb.name + "!");
    }
  }

  // Math Challenge (Q Ability + Math Focus)
  function openMathSpell() {
    if (mode !== "battle" || paused || quizOpen || shopOpen || matchEnded || !state.player.alive) return;
    const p = state.player;
    const qAb = p.bal.abilities[0];
    const cost = qAb ? qAb.cost : 45;
    if (p.mana < cost) { setBanner("Need " + cost + " Mana for " + (qAb ? qAb.name : "Spell") + " (recharging)!"); return; }
    quizOpen = true;
    input.clearAll();
    const q = questions[qIndex++ % questions.length];
    pendingQuizOutcome = { q, answered: false, correct: false };

    $("quizSkill").textContent = q.skill || "Math Power";
    $("quizDiff").textContent = q.difficulty ? q.difficulty.toUpperCase() : "CHALLENGE";
    $("quizAbilityTag").textContent = qAb ? qAb.name : p.cfg.abilityName;
    $("quizQuestion").textContent = q.question;
    $("quizHintBox").classList.add("hidden");
    $("quizHintBox").textContent = q.hint || "Break the problem into steps and check your work!";
    $("quizHintBtn").classList.toggle("hidden", !q.hint);
    $("quizFeedback").classList.add("hidden");
    $("quizContinueBtn").classList.add("hidden");

    const ansWrap = $("quizAnswers");
    const freeWrap = $("quizFreeWrap");
    ansWrap.innerHTML = "";
    if (Array.isArray(q.answers) && q.answers.length >= 2) {
      ansWrap.classList.remove("hidden");
      freeWrap.classList.add("hidden");
      const choices = q.answers.slice();
      for (let i = choices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [choices[i], choices[j]] = [choices[j], choices[i]];
      }
      choices.forEach((ans) => {
        const btn = document.createElement("button");
        btn.type = "button"; btn.textContent = ans;
        btn.onclick = () => resolveQuizChoice(btn, ans, q);
        ansWrap.appendChild(btn);
      });
    } else {
      ansWrap.classList.add("hidden");
      freeWrap.classList.remove("hidden");
      $("quizFreeInput").value = "";
      $("quizFreeInput").focus();
    }
    $("quizModal").classList.remove("hidden");
  }

  function resolveQuizChoice(clickedBtn, ans, q) {
    if (!pendingQuizOutcome || pendingQuizOutcome.answered) return;
    pendingQuizOutcome.answered = true;
    const isCorrect = Core.checkAnswer(q, ans);
    pendingQuizOutcome.correct = isCorrect;

    state.matchAnswered++;
    if (isCorrect) state.matchCorrect++;
    else state.missed.push({ question: q.question, chosen: ans, correct: q.correct, explanation: q.explanation });

    profile = Core.applyAnswerReward(profile, isCorrect);
    writeSave();
    updateHeaderStats();

    document.querySelectorAll("#quizAnswers button").forEach((b) => {
      b.disabled = true;
      if (Core.checkAnswer(q, b.textContent)) b.classList.add("correct");
      else if (b === clickedBtn && !isCorrect) b.classList.add("wrong");
    });

    const fb = $("quizFeedback");
    fb.classList.remove("hidden");
    const qAbName = state.player.bal.abilities[0].name;
    if (isCorrect) {
      playSfx("ok");
      state.player.focusStacks = Math.min(3, state.player.focusStacks + 1);
      state.player.focusTimer = RULES.math_focus_expire_seconds || 45;
      fb.innerHTML = "<b>⚡ Correct! Math Focus " + state.player.focusStacks + "/3 (+" + (state.player.focusStacks * 3) + "% spell power) · " + qAbName + " ready!</b>" +
        (settings.explain && q.explanation ? "<div style='margin-top:6px'>" + q.explanation + "</div>" : "");
      $("quizContinueBtn").textContent = "Unleash " + qAbName + " ▶";
    } else {
      playSfx("bad");
      fb.innerHTML = "<b>Nice try! The answer is " + q.correct + ".</b> No penalty — you can still cast and try again next time!" +
        (settings.explain && q.explanation ? "<div style='margin-top:6px'>" + q.explanation + "</div>" : "");
      $("quizContinueBtn").textContent = "Back to Battle ▶";
    }
    $("quizContinueBtn").classList.remove("hidden");
  }

  function finishQuizAndCast() {
    $("quizModal").classList.add("hidden");
    quizOpen = false;
    if (pendingQuizOutcome && pendingQuizOutcome.correct && state.player.alive) {
      const p = state.player;
      const qAb = p.bal.abilities[0];
      const qWt = p.weights[0];
      p.mana = Math.max(0, p.mana - (qAb.cost || 45));
      p.atkAnim = 0.5;
      playSfx("spell");
      const baseDmg = (qWt && qWt.base_damage_by_rank && qWt.base_damage_by_rank[0]) || 80;
      const rawDmg = baseDmg + p.bonusAd * ((qWt && qWt.bonus_ad_ratio) || 0) + p.ap * ((qWt && qWt.ap_ratio) || 0);
      const dmgType = (qWt && qWt.damage_type) || "magic";

      if (qAb.type === "team_shield" || (qWt && qWt.shield_base_by_rank)) {
        const sh = (qWt && qWt.shield_base_by_rank && qWt.shield_base_by_rank[0]) || 120;
        p.shield = Math.min(360, p.shield + sh);
        arena3d.spawnVfx("shield", p, p, p.cfg.colors.glow);
      } else {
        arena3d.spawnVfx("nova", p, p, p.cfg.colors.glow);
      }
      const target = findPlayerTarget(Math.max(8, qAb.range || 8));
      if (target) {
        hitTargetFromPlayer(target, Math.max(75, rawDmg), dmgType, p.cfg.colors.glow, true);
        for (const m of state.minions) {
          if (m.team === "red" && m !== target.obj && dist(m, target.obj) < 3.6) m.hp -= Math.round(Math.max(75, rawDmg) * 0.5);
        }
        setBanner("✨ " + p.name + " unleashed " + qAb.name + "!");
      } else if (state.redTower.hp > 0) {
        hitTargetFromPlayer({ type: "tower", obj: state.redTower }, Math.max(75, rawDmg) * 0.75, dmgType, p.cfg.colors.glow, true);
        setBanner("✨ " + qAb.name + " surged down the lane into the Enemy Tower!");
      }
    }
    pendingQuizOutcome = null;
  }

  // Item Shop (data/items.json)
  function openShop() {
    if (mode !== "battle" || matchEnded || quizOpen) return;
    shopOpen = true;
    input.clearAll();
    renderShop();
    $("shopModal").classList.remove("hidden");
  }
  function renderShop() {
    $("shopGoldModal").textContent = Math.floor(state.gold);
    const wrap = $("shopList");
    wrap.innerHTML = "";
    (Core.ITEMS_DATA.items || []).forEach((item) => {
      const owned = state.player.items.includes(item.id);
      const canBuy = !owned && state.gold >= item.cost;
      const statsStr = Object.entries(item.stats || {}).map(([k, v]) => "+" + v + " " + k.replace(/_/g, " ")).join(", ");
      const card = document.createElement("div");
      card.className = "missed-item";
      card.innerHTML = "<b>" + item.name + "</b> · <span style='color:#FFC857'>" + item.cost + "g</span><div class='muted' style='margin:3px 0'>" + statsStr + "</div>";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = owned ? "✓ Owned" : (canBuy ? "Buy" : "Need Gold");
      btn.disabled = !canBuy;
      btn.style.width = "100%"; btn.style.padding = "7px";
      btn.onclick = () => buyItem(item);
      card.appendChild(btn);
      wrap.appendChild(card);
    });
  }
  function buyItem(item) {
    if (state.gold < item.cost || state.player.items.includes(item.id)) return;
    state.gold -= item.cost;
    state.player.items.push(item.id);
    const st = item.stats || {};
    if (st.hp) { state.player.maxHp += st.hp; state.player.hp += st.hp; }
    if (st.mana) { state.player.maxMana += st.mana; state.player.mana += st.mana; }
    if (st.armor) state.player.armor += st.armor;
    if (st.magic_resist) state.player.mr += st.magic_resist;
    if (st.attack_damage) state.player.bonusAd += st.attack_damage;
    if (st.ability_power) state.player.ap += st.ability_power;
    if (st.move_speed) state.player.moveSpeed += st.move_speed;
    $("ownedItemsText").textContent = state.player.items.map((id) => (Core.ITEMS_DATA.items.find((x) => x.id === id) || {}).name || id).join(", ");
    playSfx("ok");
    renderShop();
    syncBattleHud();
  }

  function endMatch(victory) {
    matchEnded = true;
    input.clearAll();
    if (victory) {
      playSfx("win"); profile.wins++; profile.xp += 60; profile.coins += 30; writeSave(); updateHeaderStats();
      $("endTitle").textContent = "🏆 VICTORY!";
      $("endSubtitle").textContent = state.player.name + " destroyed the Enemy Tower and won the Emerald Forest!";
      $("endReward").textContent = "+60 XP · +30 🪙";
    } else {
      playSfx("bad"); profile.xp += 15; writeSave(); updateHeaderStats();
      $("endTitle").textContent = "🛡 DEFEAT — Great Effort!";
      $("endSubtitle").textContent = "The enemy pushed down your tower. Try again and buy items from the Shop!";
      $("endReward").textContent = "+15 XP";
    }
    $("endTime").textContent = formatTime(state.time);
    const acc = state.matchAnswered ? Math.round((state.matchCorrect / state.matchAnswered) * 100) : 100;
    $("endAcc").textContent = acc + "%";
    if (state.missed.length > 0) {
      $("missedSection").classList.remove("hidden");
      $("missedList").innerHTML = state.missed.map((m) =>
        '<div class="missed-item"><b>' + m.question + '</b><br>Your answer: ' + m.chosen + ' · Correct: <b style="color:#4de692">' + m.correct + '</b>' +
        (m.explanation ? '<div class="muted" style="margin-top:3px">' + m.explanation + '</div>' : '') + '</div>'
      ).join("");
    } else $("missedSection").classList.add("hidden");
    $("endModal").classList.remove("hidden");
  }

  function stepBattle(dt) {
    if (paused || quizOpen || shopOpen || matchEnded) return;
    state.time += dt;
    state.gold += (RULES.passive_gold_per_second || 1.5) * dt;
    $("statTimer").textContent = formatTime(state.time);

    const p = state.player, e = state.enemy;
    if (p.atkCd > 0) p.atkCd -= dt;
    if (p.qCd > 0) p.qCd -= dt;
    if (p.wCd > 0) p.wCd -= dt;
    if (p.atkAnim > 0) p.atkAnim -= dt;
    if (p.buffTimer > 0) p.buffTimer -= dt;
    if (p.slowTimer > 0) p.slowTimer -= dt;
    if (p.focusTimer > 0) { p.focusTimer -= dt; if (p.focusTimer <= 0) p.focusStacks = 0; }

    if (!p.alive) {
      p.respawn -= dt;
      if (p.respawn <= 0) { p.alive = true; p.hp = p.maxHp; p.mana = p.maxMana; p.x = -21; p.z = 0; setBanner(p.name + " is back in the fight!"); }
    } else {
      const atBase = p.x < -19.5;
      p.mana = Math.min(p.maxMana, p.mana + (atBase ? 32 : 12) * dt);
      p.hp = Math.min(p.maxHp, p.hp + (atBase ? 65 : 4) * dt);

      const mv = input.getMoveVector();
      p.moving = Math.abs(mv.dx) > 0.05 || Math.abs(mv.dy) > 0.05;
      if (p.moving) {
        const spd = p.moveSpeed * (p.slowTimer > 0 ? 0.6 : 1); // 40% slow cap per balance rules
        p.x = clamp(p.x + mv.dx * spd * dt, -23.2, 22.8);
        const minZ = Math.abs(p.x) < 4.5 ? -9.5 : -4.4;
        p.z = clamp(p.z + mv.dy * spd * dt, minZ, 4.4);
        p.facingX = mv.dx; p.facingZ = mv.dy;
      }
      [state.blueTower, state.redTower].forEach((tw) => {
        if (tw.hp > 0) {
          const d = dist(p, tw);
          if (d < 2.0 && d > 0.001) { p.x = tw.x + ((p.x - tw.x) / d) * 2.0; p.z = tw.z + ((p.z - tw.z) / d) * 2.0; }
        }
      });
    }

    if (!state.golem.alive) {
      state.golem.respawn -= dt;
      if (state.golem.respawn <= 0) { state.golem.alive = true; state.golem.hp = state.golem.maxHp; setBanner("The Emerald Golem has respawned!"); }
    } else {
      if (state.golem.cd > 0) state.golem.cd -= dt;
      if (p.alive && dist(p, state.golem) < 3.6 && state.golem.cd <= 0) {
        state.golem.cd = 1.7;
        applyDamageToChamp(p, 52, "physical");
        arena3d.spawnVfx("nova", state.golem, state.golem, 0x36b875);
      }
    }

    state.waveTimer -= dt;
    if (state.waveTimer <= 0) { spawnWave(); state.waveTimer = RULES.minion_spawn_interval_seconds || 30; }

    for (const m of state.minions) {
      if (m.cd > 0) m.cd -= dt;
      const dir = m.team === "blue" ? 1 : -1;
      let target = null, targetType = null, minD = m.range;
      for (const other of state.minions) {
        if (other.team !== m.team && other.hp > 0) {
          const d = dist(m, other);
          if (d <= minD) { minD = d; target = other; targetType = "minion"; }
        }
      }
      if (!target && m.team === "blue" && e.alive && dist(m, e) <= m.range) { target = e; targetType = "enemy"; }
      if (!target && m.team === "red" && p.alive && dist(m, p) <= m.range) { target = p; targetType = "player"; }
      const oppTower = m.team === "blue" ? state.redTower : state.blueTower;
      if (!target && oppTower.hp > 0 && dist(m, oppTower) <= m.range + 1.4) { target = oppTower; targetType = "tower"; }
      if (target) {
        if (m.cd <= 0) {
          m.cd = 1.15;
          if (m.kind === "caster" || m.kind === "siege") arena3d.spawnVfx("bolt", m, target, m.team === "blue" ? 0x45dfff : 0xed634b);
          if (targetType === "minion") target.hp -= m.atk;
          else if (targetType === "enemy") applyDamageToChamp(e, m.atk, "physical");
          else if (targetType === "player") applyDamageToChamp(p, m.atk, "physical");
          else if (targetType === "tower") {
            const eff = Core.computeEffectiveDamage(m.kind === "siege" ? m.atk * 1.4 : m.atk, target.armor);
            target.hp = Math.max(0, target.hp - eff);
            if (target === state.redTower && target.hp <= 0) endMatch(true);
            if (target === state.blueTower && target.hp <= 0) endMatch(false);
          }
        }
      } else { m.x += dir * 2.4 * dt; }
    }
    state.minions = state.minions.filter((m) => m.hp > 0 && m.x > -24 && m.x < 24);

    // Fair Bot AI (same base stats; difficulty only tunes reaction timing)
    if (e.atkCd > 0) e.atkCd -= dt;
    if (e.atkAnim > 0) e.atkAnim -= dt;
    if (e.slowTimer > 0) e.slowTimer -= dt;
    if (!e.alive) {
      e.respawn -= dt;
      if (e.respawn <= 0) { e.alive = true; e.hp = e.maxHp; e.x = 21; e.z = 0; }
    } else {
      const eSpd = e.moveSpeed * 0.85 * (e.slowTimer > 0 ? 0.6 : 1);
      if (e.hp < e.maxHp * 0.25) {
        e.moving = true; e.x = clamp(e.x + eSpd * dt, -22, 22); e.facingX = 1; e.facingZ = 0;
        if (e.x > 19.5) e.hp = Math.min(e.maxHp, e.hp + 55 * dt);
      } else {
        let tgt = null, tgtType = null;
        if (p.alive && dist(e, p) < 7.5) { tgt = p; tgtType = "player"; }
        else { for (const m of state.minions) { if (m.team === "blue" && dist(e, m) < 7.5) { tgt = m; tgtType = "minion"; break; } } }
        if (!tgt && state.blueTower.hp > 0) { tgt = state.blueTower; tgtType = "tower"; }
        if (tgt) {
          const d = dist(e, tgt);
          const stopR = Math.max(2.3, e.atkRange * 0.85);
          if (d > stopR) {
            e.moving = true;
            const nx = (tgt.x - e.x) / d, nz = (tgt.z - e.z) / d;
            e.x = clamp(e.x + nx * eSpd * dt, -22, 22); e.z = clamp(e.z + nz * eSpd * dt, -4.2, 4.2);
            e.facingX = nx; e.facingZ = nz;
          } else {
            e.moving = false;
            if (e.atkCd <= 0) {
              e.atkCd = e.atkInterval * botReactionFactor(); e.atkAnim = 0.3;
              arena3d.spawnVfx("bolt", e, tgt, 0xed634b);
              if (tgtType === "player") applyDamageToChamp(p, e.ad, "physical");
              else if (tgtType === "minion") tgt.hp -= e.ad;
              else if (tgtType === "tower") {
                state.blueTower.hp = Math.max(0, state.blueTower.hp - Core.computeEffectiveDamage(e.ad, state.blueTower.armor));
                if (state.blueTower.hp <= 0) endMatch(false);
              }
            }
          }
        }
      }
    }

    // Towers (115 raw dmg every 1.25s, minions before champions)
    [
      { tw: state.blueTower, enemyTeam: "red", champ: e, color: 0x45dfff },
      { tw: state.redTower, enemyTeam: "blue", champ: p, color: 0xed634b }
    ].forEach(({ tw, enemyTeam, champ, color }) => {
      if (tw.hp <= 0) return;
      if (tw.cd > 0) { tw.cd -= dt; return; }
      const tgt = state.minions.find((m) => m.team === enemyTeam && dist(m, tw) <= tw.range);
      if (tgt) { tw.cd = tw.interval; arena3d.spawnVfx("bolt", { x: tw.x, z: tw.z }, tgt, color); tgt.hp -= tw.dmg; }
      else if (champ.alive && dist(champ, tw) <= tw.range) {
        tw.cd = tw.interval; arena3d.spawnVfx("bolt", { x: tw.x, z: tw.z }, champ, color);
        applyDamageToChamp(champ, tw.dmg, "physical");
      }
    });

    for (let i = state.floatTexts.length - 1; i >= 0; i--) {
      state.floatTexts[i].y += dt * 1.4; state.floatTexts[i].life -= dt * 1.1;
      if (state.floatTexts[i].life <= 0) state.floatTexts.splice(i, 1);
    }
    syncBattleHud();
  }

  function syncBattleHud() {
    const p = state.player;
    const hpPct = (p.hp / p.maxHp) * 100, manaPct = (p.mana / p.maxMana) * 100;
    $("hpBar").style.width = hpPct + "%"; $("manaBar").style.width = manaPct + "%";
    $("hudMiniHp").style.width = hpPct + "%"; $("hudMiniMana").style.width = manaPct + "%";
    $("hpText").textContent = Math.ceil(p.hp) + " / " + p.maxHp + (p.shield > 0 ? " (+" + Math.round(p.shield) + "🛡)" : "");
    $("manaText").textContent = Math.floor(p.mana) + " / " + p.maxMana;
    $("focusText").textContent = p.focusStacks + "/3 (+" + (p.focusStacks * 3) + "% ability dmg)";
    $("statFocus").textContent = p.focusStacks + "/3";
    $("statCoins").textContent = Math.floor(state.gold);
    $("shopGoldTag").textContent = Math.floor(state.gold);
    $("enemyTowerBar").style.width = (state.redTower.hp / state.redTower.maxHp) * 100 + "%";
    $("enemyTowerText").textContent = Math.ceil(state.redTower.hp) + " / " + state.redTower.maxHp;
    $("allyTowerBar").style.width = (state.blueTower.hp / state.blueTower.maxHp) * 100 + "%";
    $("allyTowerText").textContent = Math.ceil(state.blueTower.hp) + " / " + state.blueTower.maxHp;
  }

  function loop(t) {
    const dt = Math.min((t - lastTime) / 1000 || 0.016, 0.05);
    lastTime = t;
    if (mode === "select") { if (preview3d) preview3d.tick(dt, settings.reducedMotion); }
    else if (state && arena3d) { stepBattle(dt); arena3d.render(state, dt, settings.reducedMotion); }
    requestAnimationFrame(loop);
  }

  function setupJoystick() {
    const zone = $("joyZone"), knob = $("joyKnob");
    let activeId = null; const maxR = 38;
    function updateJoy(cx0, cy0) {
      const r = zone.getBoundingClientRect();
      let dx = cx0 - (r.left + r.width / 2), dy = cy0 - (r.top + r.height / 2);
      const len = Math.hypot(dx, dy);
      if (len > maxR) { dx = (dx / len) * maxR; dy = (dy / len) * maxR; }
      knob.style.transform = "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px))";
      input.setJoystick(dx / maxR, dy / maxR, true);
    }
    function resetJoy() { activeId = null; knob.style.transform = "translate(-50%, -50%)"; input.setJoystick(0, 0, false); }
    zone.addEventListener("pointerdown", (e) => { e.preventDefault(); activeId = e.pointerId; try { zone.setPointerCapture(e.pointerId); } catch (_) {} updateJoy(e.clientX, e.clientY); });
    zone.addEventListener("pointermove", (e) => { if (e.pointerId !== activeId) return; e.preventDefault(); updateJoy(e.clientX, e.clientY); });
    ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => zone.addEventListener(ev, (e) => { if (e.pointerId === activeId) resetJoy(); }));
  }

  function showSelectScreen() {
    window.scrollTo(0, 0);
    mode = "select"; paused = false; shopOpen = false; input.clearAll();
    $("battleScreen").classList.add("hidden"); $("selectScreen").classList.remove("hidden");
    $("timerPill").classList.add("hidden"); $("pauseTopBtn").classList.add("hidden"); $("shopTopBtn").classList.add("hidden");
    $("pauseModal").classList.add("hidden"); $("endModal").classList.add("hidden"); $("shopModal").classList.add("hidden");
    updateHeaderStats();
  }

  function enterBattle() {
    window.scrollTo(0, 0);
    mode = "battle";
    $("selectScreen").classList.add("hidden"); $("battleScreen").classList.remove("hidden");
    $("timerPill").classList.remove("hidden"); $("pauseTopBtn").classList.remove("hidden"); $("shopTopBtn").classList.remove("hidden");
    initMatch();
  }

  function togglePause(force) {
    if (mode !== "battle" || quizOpen || shopOpen || matchEnded) return;
    paused = typeof force === "boolean" ? force : !paused;
    input.clearAll();
    $("pauseModal").classList.toggle("hidden", !paused);
  }

  window.addEventListener("keydown", (e) => {
    if (mode !== "battle") {
      if (e.key === "Enter" && !$("selectScreen").classList.contains("hidden")) enterBattle();
      return;
    }
    if (e.key.toLowerCase() === "p" || e.key === "Escape") { togglePause(); return; }
    if (quizOpen || shopOpen || paused || matchEnded) return;
    input.setKey(e.code, true); input.setKey(e.key, true);
    if (e.code === "Space") { e.preventDefault(); doBasicAttack(); }
    if (e.key.toLowerCase() === "e" || e.key.toLowerCase() === "q") { e.preventDefault(); openMathSpell(); }
    if (e.key.toLowerCase() === "w" && !e.repeat && e.shiftKey) { e.preventDefault(); doWAbility(); }
  });
  window.addEventListener("keyup", (e) => { input.setKey(e.code, false); input.setKey(e.key, false); });
  window.addEventListener("blur", () => input.clearAll());
  document.addEventListener("visibilitychange", () => { if (document.hidden) input.clearAll(); });
  window.addEventListener("resize", () => { if (arena3d && mode === "battle") arena3d.resize(); });

  $("startBattleBtn").onclick = enterBattle;
  $("attackBtn").onclick = doBasicAttack;
  $("qBtn").onclick = openMathSpell;
  $("wBtn").onclick = doWAbility;
  $("shopBtn").onclick = openShop;
  $("shopTopBtn").onclick = openShop;
  $("closeShopBtn").onclick = () => { $("shopModal").classList.add("hidden"); shopOpen = false; };
  $("touchAttack").onclick = doBasicAttack;
  $("touchW").onclick = doWAbility;
  $("touchSpell").onclick = openMathSpell;
  $("pauseBtn").onclick = () => togglePause(true);
  $("pauseTopBtn").onclick = () => togglePause(true);
  $("resumeBtn").onclick = () => togglePause(false);
  $("restartBtn").onclick = () => initMatch();
  $("pauseRestartBtn").onclick = () => { $("pauseModal").classList.add("hidden"); initMatch(); };
  $("changeChampBtn").onclick = showSelectScreen;
  $("pauseSelectBtn").onclick = showSelectScreen;
  $("endPlayAgainBtn").onclick = () => { $("endModal").classList.add("hidden"); initMatch(); };
  $("endChampBtn").onclick = showSelectScreen;
  $("quizHintBtn").onclick = () => $("quizHintBox").classList.remove("hidden");
  $("quizContinueBtn").onclick = finishQuizAndCast;
  $("quizFreeSubmit").onclick = () => {
    if (pendingQuizOutcome) resolveQuizChoice(null, $("quizFreeInput").value, pendingQuizOutcome.q);
  };

  $("packBtnIan").onclick = () => selectBuiltInPack("ian");
  $("packBtnSean").onclick = () => selectBuiltInPack("sean");
  $("packBtnSample").onclick = () => selectBuiltInPack("sample");
  $("battlePackIan").onclick = () => selectBuiltInPack("ian");
  $("battlePackSean").onclick = () => selectBuiltInPack("sean");
  $("battlePackSample").onclick = () => selectBuiltInPack("sample");
  $("uploadPackBtn").onclick = () => $("fileInput").click();
  $("battleLoadBtn").onclick = () => $("fileInput").click();
  $("fileInput").onchange = (e) => { handleFileImport(e.target.files[0]); e.target.value = ""; };
  document.querySelectorAll(".view-tab").forEach((b) => { b.onclick = () => setPreviewMode(b.dataset.view); });

  $("settingsTopBtn").onclick = () => $("settingsModal").classList.remove("hidden");
  $("closeSettingsBtn").onclick = () => $("settingsModal").classList.add("hidden");
  $("helpBtn").onclick = () => $("helpModal").classList.remove("hidden");
  $("closeHelpBtn").onclick = () => $("helpModal").classList.add("hidden");

  $("optSound").onchange = (e) => { settings.sound = e.target.checked; };
  $("optExplain").onchange = (e) => { settings.explain = e.target.checked; };
  $("optLargeText").onchange = (e) => { settings.largeText = e.target.checked; document.body.classList.toggle("large-text", settings.largeText); };
  $("optReducedMotion").onchange = (e) => { settings.reducedMotion = e.target.checked; };
  $("optDifficulty").onchange = (e) => { settings.difficulty = e.target.value; };

  preview3d = new ChampionPreview3D($("previewCanvas"));
  renderChampionCards();
  selectChampion("nova");
  setPreviewMode("art");
  updateHeaderStats();
  setupJoystick();
  selectBuiltInPack("ian");
  requestAnimationFrame(loop);
})();
