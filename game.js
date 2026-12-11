/**
 * WAVESTRIKE // Tactical Auto-Battler Engine
 * - Hold & fight enemies in front of the core before advancing forward
 * - Forward-only progression with backline-lagging healers
 * - Clean structure & unit collision without over-push jitter
 */

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const miniCtx = minimapCanvas.getContext("2d");

  SpriteEngine.init();

  const STORAGE_KEY = "wavestrike_career_stats_v1";

  const DEFAULT_CAREER = {
    wins: 0,
    losses: 0,
    streak: 0,
    bestStreak: 0,
    totalKills: 0,
    totalUnitsDeployed: 0,
    totalBoomsUsed: 0,
    totalUnderdogBooms: 0,
    totalMineralsMined: 0,
    wavesCleared: 0
  };

  function loadCareerStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...DEFAULT_CAREER };
      return { ...DEFAULT_CAREER, ...JSON.parse(raw) };
    } catch (_) {
      return { ...DEFAULT_CAREER };
    }
  }

  function saveCareerStats(stats) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (_) {}
  }

  let careerStats = loadCareerStats();

  const RACES = {
    humans: {
      id: "humans",
      name: "HUMANS",
      boomColor: "#38bdf8",
      units: [
        { key: "h_ranger",    name: "RANGER",      role: "ANTI-AIR", tier: 1, cost: 40,  supply: 1, hp: 125, speed: 102, range: 165, damage: 17, rate: 0.72, armorClass: "light", bonusVs: "air",   bonusMult: 1.55, radius: 13, splash: 0,  projectile: "bullet",  color: "#38bdf8", visual: { body: "infantry", scale: 0.96, variant: 0, hasTurret: false } },
        { key: "h_breacher",  name: "BREACHER",    role: "FLAMER",   tier: 1, cost: 52,  supply: 1, hp: 185, speed: 96,  range: 92,  damage: 25, rate: 0.88, armorClass: "light", bonusVs: "light", bonusMult: 1.45, radius: 14, splash: 44, projectile: "flame",   color: "#fb923c", visual: { body: "infantry", scale: 1.05, variant: 1, hasTurret: false } },
        { key: "h_medic",     name: "FIELD MED",   role: "HEALER",   tier: 1, cost: 55,  supply: 1, hp: 130, speed: 88,  range: 195, damage: 23, rate: 0.76, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal",    color: "#4ade80", supportHeal: true, visual: { body: "infantry", scale: 0.96, variant: 2, hasTurret: false } },
        { key: "h_sniper",    name: "MARKSMAN",    role: "SNIPER",   tier: 2, cost: 78,  supply: 1, hp: 115, speed: 90,  range: 275, damage: 54, rate: 1.65, armorClass: "light", bonusVs: "light", bonusMult: 1.55, radius: 13, splash: 0,  projectile: "rail",    color: "#a5b4fc", visual: { body: "infantry", scale: 0.98, variant: 3, hasTurret: false } },
        { key: "h_hellhound", name: "HELLHOUND",   role: "RAIDER",   tier: 1, cost: 72,  supply: 2, hp: 235, speed: 138, range: 130, damage: 25, rate: 0.84, armorClass: "heavy", bonusVs: "light", bonusMult: 1.45, radius: 16, splash: 36, projectile: "flame",   color: "#f97316", visual: { body: "heavy",    scale: 0.86, variant: 4, hasTurret: true } },
        { key: "h_goliath",   name: "GOLIATH",     role: "ARMOR",    tier: 2, cost: 95,  supply: 2, hp: 365, speed: 70,  range: 195, damage: 38, rate: 1.28, armorClass: "heavy", bonusVs: "light", bonusMult: 1.45, radius: 19, splash: 50, projectile: "shell",   color: "#818cf8", visual: { body: "heavy",    scale: 1.02, variant: 5, hasTurret: true } },
        { key: "h_artillery", name: "SIEGE TANK",  role: "SIEGE",    tier: 2, cost: 115, supply: 2, hp: 295, speed: 54,  range: 315, damage: 64, rate: 1.95, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.45, radius: 20, splash: 72, projectile: "shell",   color: "#facc15", visual: { body: "heavy",    scale: 1.10, variant: 6, hasTurret: true } },
        { key: "h_valkyrie",  name: "VALKYRIE",    role: "FIGHTER",  tier: 2, cost: 95,  supply: 2, hp: 220, speed: 128, range: 175, damage: 32, rate: 0.92, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.55, radius: 16, splash: 0,  projectile: "laser",   color: "#c084fc", visual: { body: "air",      scale: 0.96, variant: 7, hasTurret: false } },
        { key: "h_gunship",   name: "BANSHEE",     role: "GUNSHIP",  tier: 3, cost: 135, supply: 3, hp: 310, speed: 106, range: 195, damage: 45, rate: 1.15, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.5,  radius: 18, splash: 46, projectile: "missile", color: "#38bdf8", visual: { body: "air",      scale: 1.08, variant: 8, hasTurret: false } },
        { key: "h_cruiser",   name: "DREADNOUGHT", role: "CAPITAL",  tier: 3, cost: 190, supply: 4, hp: 640, speed: 58,  range: 225, damage: 66, rate: 1.32, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 24, splash: 56, projectile: "laser",   color: "#7dd3fc", visual: { body: "air",      scale: 1.32, variant: 9, hasTurret: false } }
      ]
    },
    bugs: {
      id: "bugs",
      name: "BUGS",
      boomColor: "#a3e635",
      units: [
        { key: "b_skitter",   name: "SKITTERLING", role: "SWARM",    tier: 1, cost: 30,  supply: 1, hp: 105, speed: 142, range: 42,  damage: 16, rate: 0.58, armorClass: "light", bonusVs: "light", bonusMult: 1.4,  radius: 12, splash: 0,  projectile: "acid", color: "#a3e635", visual: { body: "infantry", scale: 0.88, variant: 0, hasTurret: false } },
        { key: "b_spitter",   name: "VENOM SPIT",  role: "ANTI-AIR", tier: 1, cost: 45,  supply: 1, hp: 120, speed: 100, range: 165, damage: 18, rate: 0.78, armorClass: "light", bonusVs: "air",   bonusMult: 1.55, radius: 13, splash: 0,  projectile: "acid", color: "#4ade80", visual: { body: "infantry", scale: 0.96, variant: 1, hasTurret: false } },
        { key: "b_symbiote",  name: "BROOD NURSE", role: "HEALER",   tier: 1, cost: 52,  supply: 1, hp: 125, speed: 90,  range: 190, damage: 21, rate: 0.74, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal", color: "#86efac", supportHeal: true, visual: { body: "infantry", scale: 0.96, variant: 2, hasTurret: false } },
        { key: "b_lurker",    name: "SPINEFIEND",  role: "SPINES",   tier: 2, cost: 82,  supply: 2, hp: 220, speed: 88,  range: 220, damage: 40, rate: 1.32, armorClass: "light", bonusVs: "light", bonusMult: 1.6,  radius: 15, splash: 58, projectile: "acid", color: "#bef264", visual: { body: "infantry", scale: 1.12, variant: 3, hasTurret: false } },
        { key: "b_charger",   name: "RAM BEETLE",  role: "CHARGER",  tier: 1, cost: 72,  supply: 2, hp: 295, speed: 122, range: 50,  damage: 33, rate: 0.88, armorClass: "heavy", bonusVs: "light", bonusMult: 1.5,  radius: 17, splash: 38, projectile: "acid", color: "#34d399", visual: { body: "heavy",    scale: 0.92, variant: 4, hasTurret: false } },
        { key: "b_ravager",   name: "BILE MORTAR", role: "ARTILLERY",tier: 2, cost: 98,  supply: 2, hp: 340, speed: 72,  range: 240, damage: 46, rate: 1.40, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.5,  radius: 19, splash: 60, projectile: "acid", color: "#a3e635", visual: { body: "heavy",    scale: 1.04, variant: 5, hasTurret: true } },
        { key: "b_behemoth",  name: "GORGON",      role: "BRUISER",  tier: 3, cost: 160, supply: 3, hp: 560, speed: 64,  range: 74,  damage: 64, rate: 1.24, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.55, radius: 23, splash: 64, projectile: "acid", color: "#10b981", visual: { body: "heavy",    scale: 1.24, variant: 6, hasTurret: false } },
        { key: "b_wasp",      name: "SHRIEKER",    role: "INTERCEPT",tier: 2, cost: 86,  supply: 2, hp: 195, speed: 140, range: 160, damage: 29, rate: 0.80, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.55, radius: 15, splash: 0,  projectile: "acid", color: "#a3e635", visual: { body: "air",      scale: 0.92, variant: 7, hasTurret: false } },
        { key: "b_broodlord", name: "HIVE WYRM",   role: "WYRM",     tier: 2, cost: 120, supply: 3, hp: 325, speed: 102, range: 210, damage: 44, rate: 1.15, armorClass: "air",   bonusVs: "light", bonusMult: 1.5,  radius: 18, splash: 50, projectile: "acid", color: "#4ade80", visual: { body: "air",      scale: 1.10, variant: 8, hasTurret: false } },
        { key: "b_leviathan", name: "LEVIATHAN",   role: "CAPITAL",  tier: 3, cost: 195, supply: 4, hp: 660, speed: 55,  range: 220, damage: 68, rate: 1.32, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 25, splash: 60, projectile: "acid", color: "#bef264", visual: { body: "air",      scale: 1.35, variant: 9, hasTurret: false } }
      ]
    },
    aliens: {
      id: "aliens",
      name: "ALIENS",
      boomColor: "#22d3ee",
      units: [
        { key: "a_zealot",    name: "BLADEGUARD",   role: "BLADES",   tier: 1, cost: 44,  supply: 1, hp: 175, speed: 118, range: 48,  damage: 23, rate: 0.74, armorClass: "light", bonusVs: "light", bonusMult: 1.45, radius: 14, splash: 0,  projectile: "psi",   color: "#22d3ee", visual: { body: "infantry", scale: 1.00, variant: 0, hasTurret: false } },
        { key: "a_stalker",   name: "PHASE ARCHER", role: "ANTI-AIR", tier: 1, cost: 54,  supply: 1, hp: 135, speed: 104, range: 175, damage: 20, rate: 0.80, armorClass: "light", bonusVs: "air",   bonusMult: 1.55, radius: 13, splash: 0,  projectile: "laser", color: "#818cf8", visual: { body: "infantry", scale: 0.98, variant: 1, hasTurret: false } },
        { key: "a_oracle",    name: "MENDER",       role: "HEALER",   tier: 1, cost: 60,  supply: 1, hp: 135, speed: 90,  range: 205, damage: 24, rate: 0.78, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal",  color: "#67e8f9", supportHeal: true, visual: { body: "infantry", scale: 0.98, variant: 2, hasTurret: false } },
        { key: "a_templar",   name: "ARCHONITE",    role: "PSI-STORM",tier: 2, cost: 88,  supply: 2, hp: 170, speed: 92,  range: 210, damage: 43, rate: 1.38, armorClass: "light", bonusVs: "light", bonusMult: 1.6,  radius: 14, splash: 64, projectile: "psi",   color: "#e879f9", visual: { body: "infantry", scale: 1.04, variant: 3, hasTurret: false } },
        { key: "a_strider",   name: "GRAV-LANCER",  role: "SKIFF",    tier: 1, cost: 76,  supply: 2, hp: 250, speed: 126, range: 158, damage: 27, rate: 0.94, armorClass: "heavy", bonusVs: "light", bonusMult: 1.45, radius: 17, splash: 0,  projectile: "laser", color: "#38bdf8", visual: { body: "heavy",    scale: 0.90, variant: 4, hasTurret: false } },
        { key: "a_immortal",  name: "AEGIS MECH",   role: "ANTI-ARMOR",tier:2, cost: 102, supply: 2, hp: 395, speed: 70,  range: 188, damage: 44, rate: 1.26, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.6,  radius: 19, splash: 0,  projectile: "rail",  color: "#fde047", visual: { body: "heavy",    scale: 1.04, variant: 5, hasTurret: true } },
        { key: "a_colossus",  name: "SOLAR PRISM",  role: "BEAM-SWEEP",tier:3, cost: 150, supply: 3, hp: 440, speed: 62,  range: 255, damage: 54, rate: 1.48, armorClass: "heavy", bonusVs: "light", bonusMult: 1.7,  radius: 21, splash: 70, projectile: "laser", color: "#facc15", visual: { body: "heavy",    scale: 1.18, variant: 6, hasTurret: true } },
        { key: "a_phoenix",   name: "STARWING",     role: "FIGHTER",  tier: 2, cost: 92,  supply: 2, hp: 210, speed: 142, range: 168, damage: 30, rate: 0.82, armorClass: "air",   bonusVs: "air",   bonusMult: 1.55, radius: 16, splash: 0,  projectile: "laser", color: "#22d3ee", visual: { body: "air",      scale: 0.94, variant: 7, hasTurret: false } },
        { key: "a_voidray",   name: "VOID BEAM",    role: "PRISM",    tier: 2, cost: 122, supply: 3, hp: 310, speed: 106, range: 205, damage: 48, rate: 1.08, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.6,  radius: 18, splash: 0,  projectile: "rail",  color: "#c084fc", visual: { body: "air",      scale: 1.08, variant: 8, hasTurret: false } },
        { key: "a_carrier",   name: "SOVEREIGN",    role: "CAPITAL",  tier: 3, cost: 195, supply: 4, hp: 650, speed: 56,  range: 235, damage: 70, rate: 1.28, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 24, splash: 58, projectile: "psi",   color: "#fde047", visual: { body: "air",      scale: 1.34, variant: 9, hasTurret: false } }
      ]
    }
  };

  for (const raceKey of Object.keys(RACES)) {
    for (const u of RACES[raceKey].units) {
      SpriteEngine.ensureUnitSprites(u.key, raceKey, "player", u.visual);
      SpriteEngine.ensureUnitSprites(u.key, raceKey, "enemy", u.visual);
      SpriteEngine.buildPortraitDataUrl(u.key);
    }
  }

  const WORLD_W = 2200;
  const WORLD_H = 1200;
  const CENTER_X = WORLD_W / 2;
  const BASE_RADIUS = 58;
  const SILO_RADIUS = 28;
  const WAVE_INTERVAL = 18.0;

  const BOOM_BALANCE = {
    maxHeldCharges: 2,
    maxEarnedPerMatch: 3,
    grantCooldown: 35.0,
    coreHpLeadThreshold: 0.25,
    criticalCoreHpThreshold: 0.35,
    valueRatioThreshold: 1.85,
    minValueGap: 450,
    minWaveForValueTrigger: 3
  };

  const DIFFICULTY_CFG = {
    easy:   { aiIncomeMult: 0.72, think: 3.4, smart: 0.25, maxGas: 2, buys: 2, boomAt: 950, techChance: 0.25 },
    normal: { aiIncomeMult: 0.95, think: 1.9, smart: 0.72, maxGas: 4, buys: 3, boomAt: 740, techChance: 0.50 },
    hard:   { aiIncomeMult: 1.22, think: 0.9, smart: 0.92, maxGas: 5, buys: 4, boomAt: 640, techChance: 0.65 }
  };

  function generateRoomCode() {
    return "WS-" + String(Math.floor(1000 + Math.random() * 9000));
  }

  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("wavestrike_1v1_lobby") : null;

  function createMatchTracker() {
    return {
      unitsDeployed: 0,
      enemiesKilled: 0,
      boomsUsed: 0,
      underdogBoomsEarned: 0,
      gasBuilt: 0,
      mineralsMined: 260
    };
  }

  const state = {
    running: false,
    paused: false,
    gameOver: false,
    mode: "solo",
    difficulty: "normal",
    playerRace: "humans",
    enemyRace: "bugs",
    dockCollapsed: false,
    autoCam: true,
    isPortrait: false,
    lobby: {
      code: generateRoomCode(),
      playerReady: false,
      p2Connected: false,
      p2Ready: false,
      p2Race: "bugs",
      slots: [
        { id: "p1", name: "PLAYER 1 (YOU)", team: "player", race: "humans", ready: false },
        { id: "p2", name: "PLAYER 2", team: "enemy", race: "bugs", ready: false, connected: false }
      ]
    },
    time: 0,
    waveNumber: 1,
    waveTimer: WAVE_INTERVAL,
    shake: 0,
    camera: { x: 0, y: 0, w: 0, h: 0, zoom: 1.0 },
    pointers: new Map(),
    drag: { active: false, startX: 0, startY: 0, camStartX: 0, camStartY: 0, moved: false },
    pinch: { active: false, startDist: 0, startZoom: 1.0 },
    keys: {},
    player: null,
    enemy: null,
    matchStats: createMatchTracker(),
    units: [],
    projectiles: [],
    particles: [],
    craters: [],
    boomWaves: [],
    floatingTexts: [],
    toastTimer: 0
  };

  const ui = {
    crystalCount: document.getElementById("crystalCount"),
    incomeRate: document.getElementById("incomeRate"),
    waveLabel: document.getElementById("waveLabel"),
    waveTimer: document.getElementById("waveTimer"),
    waveProgressFill: document.getElementById("waveProgressFill"),
    waveStackPanel: document.getElementById("waveStackPanel"),
    waveStackTotal: document.getElementById("waveStackTotal"),
    waveStackBreakdown: document.getElementById("waveStackBreakdown"),
    playerRaceTag: document.getElementById("playerRaceTag"),
    enemyRaceTag: document.getElementById("enemyRaceTag"),
    playerCoreHp: document.getElementById("playerCoreHp"),
    enemyCoreHp: document.getElementById("enemyCoreHp"),
    toast: document.getElementById("statusToast"),
    btnCamMode: document.getElementById("btnCamMode"),
    btnPause: document.getElementById("btnPause"),
    bottomDock: document.getElementById("bottomDock"),
    btnToggleDock: document.getElementById("btnToggleDock"),
    dockToggleArrow: document.getElementById("dockToggleArrow"),
    dockToggleLabel: document.getElementById("dockToggleLabel"),
    btnBoom: document.getElementById("btnBoom"),
    boomCharges: document.getElementById("boomCharges"),
    btnBuildGas: document.getElementById("btnBuildGas"),
    gasLabel: document.getElementById("gasLabel"),
    costGas: document.getElementById("costGas"),
    btnUpgradeTech: document.getElementById("btnUpgradeTech"),
    costTech: document.getElementById("costTech"),
    techLabel: document.getElementById("techLabel"),
    unitRosterRow: document.getElementById("unitRosterRow"),
    overlay: document.getElementById("overlay"),
    modalTitle: document.getElementById("modalTitle"),
    modalDesc: document.getElementById("modalDesc"),
    careerRecord: document.getElementById("careerRecord"),
    careerWinRate: document.getElementById("careerWinRate"),
    careerKills: document.getElementById("careerKills"),
    careerBooms: document.getElementById("careerBooms"),
    postMatchPanel: document.getElementById("postMatchPanel"),
    outcomeBadge: document.getElementById("outcomeBadge"),
    matchDuration: document.getElementById("matchDuration"),
    matchStatsGrid: document.getElementById("matchStatsGrid"),
    careerTotalsLine: document.getElementById("careerTotalsLine"),
    btnResetStats: document.getElementById("btnResetStats"),
    btnStart: document.getElementById("btnStart"),
    tabSolo: document.getElementById("tabSolo"),
    tabLobby: document.getElementById("tabLobby"),
    lobbyPanel: document.getElementById("lobbyPanel"),
    soloDiffRow: document.getElementById("soloDiffRow"),
    lobbyCode: document.getElementById("lobbyCode"),
    lobbySlots: document.getElementById("lobbySlots"),
    btnReadyToggle: document.getElementById("btnReadyToggle"),
    btnSimJoin: document.getElementById("btnSimJoin"),
    btnNewCode: document.getElementById("btnNewCode")
  };

  function formatDuration(sec) {
    const total = Math.max(0, Math.floor(sec));
    const mins = String(Math.floor(total / 60)).padStart(2, "0");
    const rem = String(total % 60).padStart(2, "0");
    return `${mins}:${rem}`;
  }

  function renderCareerUI() {
    const games = careerStats.wins + careerStats.losses;
    const rate = games > 0 ? Math.round((careerStats.wins / games) * 100) : 0;
    ui.careerRecord.textContent = `${careerStats.wins}W - ${careerStats.losses}L`;
    ui.careerWinRate.textContent = `${rate}%`;
    ui.careerKills.textContent = String(careerStats.totalKills);
    ui.careerBooms.textContent = String(careerStats.totalBoomsUsed);
    ui.careerTotalsLine.textContent = `Streak: ${careerStats.streak} (Best ${careerStats.bestStreak}) · ${careerStats.totalUnitsDeployed} Units Deployed`;
  }

  function pulseButton(el) {
    if (!el || el.disabled) return;
    el.classList.remove("is-pressed");
    void el.offsetWidth;
    el.classList.add("is-pressed");
    clearTimeout(el._pressTimer);
    el._pressTimer = setTimeout(() => {
      el.classList.remove("is-pressed");
    }, 240);
  }

  function bindPressAnimations(root = document) {
    root.querySelectorAll("button").forEach((btn) => {
      if (btn.dataset.pressBound) return;
      btn.dataset.pressBound = "1";
      btn.classList.add("pressable");
      btn.addEventListener("pointerdown", () => {
        if (!btn.disabled) pulseButton(btn);
      });
    });
  }

  function isCompactMobile() {
    return window.innerHeight <= 540 || window.innerWidth <= 760 || window.innerHeight > window.innerWidth;
  }

  function getDefaultZoomForViewport() {
    const portrait = window.innerHeight > window.innerWidth;
    if (portrait) {
      return Math.max(getMinZoom(), Math.min(0.62, window.innerWidth / 1180));
    }
    if (window.innerHeight <= 540 || window.innerWidth <= 760) {
      return Math.max(getMinZoom(), 0.68);
    }
    return 1.0;
  }

  function setDockCollapsed(collapsed) {
    state.dockCollapsed = collapsed;
    ui.bottomDock.classList.toggle("collapsed", collapsed);
    ui.dockToggleArrow.textContent = collapsed ? "▲" : "▼";
    ui.dockToggleLabel.textContent = collapsed ? "UNITS" : "HIDE";
  }

  function setAutoCam(enabled) {
    state.autoCam = enabled;
    ui.btnCamMode.classList.toggle("active", enabled);
    ui.btnCamMode.textContent = enabled ? "AUTO CAM" : "FREE CAM";
  }

  function showToast(msg) {
    ui.toast.textContent = msg;
    ui.toast.classList.remove("hidden");
    state.toastTimer = 2.4;
  }

  function spawnFloatingText(x, y, text, color = "#7dd3fc") {
    state.floatingTexts.push({ x, y, text, color, life: 1.5, maxLife: 1.5 });
  }

  function getMinZoom() {
    return Math.max(0.35, Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H));
  }

  function resize() {
    const prevPortrait = state.isPortrait;
    state.isPortrait = window.innerHeight > window.innerWidth;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    state.camera.w = window.innerWidth;
    state.camera.h = window.innerHeight;

    if (prevPortrait !== state.isPortrait || state.camera.zoom === 1.0) {
      state.camera.zoom = getDefaultZoomForViewport();
      if (state.isPortrait) {
        centerCameraOn(CENTER_X, WORLD_H / 2);
      }
    }
    clampCamera();
  }

  function clampCamera() {
    const minZ = getMinZoom();
    state.camera.zoom = Math.max(minZ, Math.min(1.45, state.camera.zoom));
    const viewW = state.camera.w / state.camera.zoom;
    const viewH = state.camera.h / state.camera.zoom;
    const maxX = Math.max(0, WORLD_W - viewW);
    const maxY = Math.max(0, WORLD_H - viewH);
    state.camera.x = Math.max(0, Math.min(maxX, state.camera.x));
    state.camera.y = Math.max(0, Math.min(maxY, state.camera.y));
  }

  function centerCameraOn(worldX, worldY) {
    const viewW = state.camera.w / state.camera.zoom;
    const viewH = state.camera.h / state.camera.zoom;
    state.camera.x = worldX - viewW / 2;
    state.camera.y = worldY - viewH / 2;
    clampCamera();
  }

  function generateTerrainCraters() {
    state.craters = [];
    for (let i = 0; i < 34; i++) {
      state.craters.push({
        x: 180 + ((i * 397) % (WORLD_W - 360)),
        y: 120 + ((i * 251) % (WORLD_H - 240)),
        r: 22 + (i % 4) * 14
      });
    }
  }

  function broadcastLobbyState() {
    if (!channel) return;
    channel.postMessage({
      code: state.lobby.code,
      race: state.playerRace,
      ready: state.lobby.playerReady
    });
  }

  if (channel) {
    channel.onmessage = (event) => {
      const msg = event.data;
      if (!msg || msg.code !== state.lobby.code) return;
      state.lobby.p2Connected = true;
      if (msg.race) state.lobby.p2Race = msg.race;
      if (typeof msg.ready === "boolean") state.lobby.p2Ready = msg.ready;
      syncLobbyUI();
    };
  }

  function syncLobbyUI() {
    if (state.lobby.p2Race === state.playerRace) {
      const others = Object.keys(RACES).filter((r) => r !== state.playerRace);
      state.lobby.p2Race = others[0];
    }

    state.lobby.slots = [
      {
        id: "p1",
        name: "PLAYER 1 (YOU)",
        team: "player",
        race: state.playerRace,
        ready: state.lobby.playerReady,
        connected: true
      },
      {
        id: "p2",
        name: "PLAYER 2",
        team: "enemy",
        race: state.lobby.p2Race,
        ready: state.lobby.p2Connected && state.lobby.p2Ready,
        connected: state.lobby.p2Connected
      }
    ];

    ui.lobbyCode.textContent = state.lobby.code;
    ui.lobbySlots.innerHTML = "";

    for (const slot of state.lobby.slots) {
      const row = document.createElement("div");
      row.className = "lobby-slot";
      const sideLabel = slot.team === "player" ? "WEST HALF" : "EAST HALF";
      const statusText = !slot.connected ? "OPEN SLOT" : slot.ready ? "READY" : "CONNECTED";
      row.innerHTML = `
        <div>
          <span class="slot-name">${slot.name}</span>
          <span class="slot-meta">• ${RACES[slot.race].name} (${sideLabel})</span>
        </div>
        <span class="ready-badge ${slot.ready ? "is-ready" : "not-ready"}">${statusText}</span>
      `;
      ui.lobbySlots.appendChild(row);
    }

    ui.btnSimJoin.textContent = state.lobby.p2Connected ? "P2 CONNECTED" : "SIMULATE P2";
    ui.btnReadyToggle.textContent = state.lobby.playerReady ? "✓ READY (TAP TO UNREADY)" : "READY UP";
    ui.btnReadyToggle.classList.toggle("active", state.lobby.playerReady);

    if (state.mode === "lobby") {
      const bothReady = state.lobby.p2Connected && state.lobby.playerReady && state.lobby.p2Ready;
      ui.btnStart.disabled = !bothReady;
      if (!state.lobby.p2Connected) {
        ui.btnStart.textContent = "WAITING FOR 1V1 OPPONENT...";
      } else if (!bothReady) {
        ui.btnStart.textContent = "WAITING FOR BOTH READY...";
      } else {
        ui.btnStart.textContent = "LAUNCH 1V1 BATTLE";
      }
    } else {
      ui.btnStart.disabled = false;
      if (state.gameOver) {
        ui.btnStart.textContent = "PLAY AGAIN";
      } else if (state.paused) {
        ui.btnStart.textContent = "RESUME BATTLE";
      } else {
        ui.btnStart.textContent = "LAUNCH BATTLE";
      }
    }
  }

  function setMode(mode) {
    state.mode = mode;
    ui.tabSolo.classList.toggle("active", mode === "solo");
    ui.tabLobby.classList.toggle("active", mode === "lobby");
    ui.lobbyPanel.classList.toggle("hidden", mode !== "lobby");
    ui.soloDiffRow.classList.toggle("hidden", mode !== "solo");
    if (mode === "lobby") broadcastLobbyState();
    syncLobbyUI();
  }

  function createFaction(team, raceKey, baseX, baseY) {
    const race = RACES[raceKey];
    const isPlayer = team === "player";
    return {
      team,
      raceKey,
      race,
      baseX,
      baseY,
      siloX: isPlayer ? baseX + 350 : baseX - 350,
      siloY: baseY,
      siloHp: 950,
      siloMaxHp: 950,
      siloAlive: true,
      hp: 3400,
      maxHp: 3400,
      crystals: 260,
      baseIncome: 13.5,
      gasCount: 0,
      maxGas: 5,
      gasCost: 115,
      gasPauseTimer: 0,
      tech: 1,
      maxTech: 3,
      techCost: 130,
      boomCharges: 1,
      boomsEarned: 1,
      lastBoomGrantTime: -999,
      criticalBoomGranted: false,
      waveStack: [],
      aiTimer: 1.4
    };
  }

  function grantUnderdogBoom(faction, reasonLabel) {
    if (!faction || state.gameOver) return false;
    if (faction.boomCharges >= BOOM_BALANCE.maxHeldCharges) return false;
    if (faction.boomsEarned >= BOOM_BALANCE.maxEarnedPerMatch) return false;
    if (state.time - faction.lastBoomGrantTime < BOOM_BALANCE.grantCooldown) return false;

    faction.boomCharges += 1;
    faction.boomsEarned += 1;
    faction.lastBoomGrantTime = state.time;

    if (faction.team === "player") {
      state.matchStats.underdogBoomsEarned += 1;
    }

    spawnBurst(faction.baseX, faction.baseY, "#38bdf8", 24);
    spawnFloatingText(faction.baseX, faction.baseY - 92, `UNDERDOG BOOM +1 (${reasonLabel})`, "#38bdf8");

    if (faction.team === "player") {
      showToast(`Underdog BOOM Granted (${reasonLabel})! [${faction.boomCharges} Ready]`);
    } else if (state.mode !== "solo") {
      showToast(`Enemy earned Underdog BOOM (${reasonLabel})!`);
    }
    return true;
  }

  function getFactionForceValue(faction) {
    let total = 0;
    for (const u of state.units) {
      if (u.hp > 0 && u.team === faction.team) {
        const def = getUnitDef(faction.raceKey, u.type);
        if (def) total += def.cost * (u.hp / u.maxHp);
      }
    }
    for (const key of faction.waveStack) {
      const def = getUnitDef(faction.raceKey, key);
      if (def) total += def.cost;
    }
    return total;
  }

  function evaluateUnderdogBooms() {
    if (!state.player || !state.enemy || state.gameOver) return;

    const pairs = [
      { underdog: state.player, leader: state.enemy },
      { underdog: state.enemy, leader: state.player }
    ];

    for (const { underdog, leader } of pairs) {
      if (underdog.boomCharges >= BOOM_BALANCE.maxHeldCharges) continue;
      if (underdog.boomsEarned >= BOOM_BALANCE.maxEarnedPerMatch) continue;
      if (state.time - underdog.lastBoomGrantTime < BOOM_BALANCE.grantCooldown) continue;

      const uCorePct = underdog.hp / underdog.maxHp;
      const lCorePct = leader.hp / leader.maxHp;

      if (!underdog.criticalBoomGranted && uCorePct <= BOOM_BALANCE.criticalCoreHpThreshold) {
        underdog.criticalBoomGranted = true;
        grantUnderdogBoom(underdog, "CORE CRITICAL");
        continue;
      }

      if (uCorePct <= 0.70 && lCorePct - uCorePct >= BOOM_BALANCE.coreHpLeadThreshold) {
        grantUnderdogBoom(underdog, "CORE DEFICIT");
        continue;
      }

      if (state.waveNumber >= BOOM_BALANCE.minWaveForValueTrigger) {
        const uVal = getFactionForceValue(underdog);
        const lVal = getFactionForceValue(leader);
        if (lVal - uVal >= BOOM_BALANCE.minValueGap && lVal >= Math.max(1, uVal) * BOOM_BALANCE.valueRatioThreshold) {
          grantUnderdogBoom(underdog, "OUTNUMBERED");
        }
      }
    }
  }

  function getGasRefineryPosition(faction, index) {
    const isPlayer = faction.team === "player";
    const angle = isPlayer
      ? Math.PI * 0.72 + index * 0.36
      : Math.PI * 0.28 - index * 0.36;
    const dist = BASE_RADIUS + 46;
    return {
      x: faction.baseX + Math.cos(angle) * dist,
      y: faction.baseY + Math.sin(angle) * dist
    };
  }

  function getGasBonusIncome(f) {
    return f.gasCount * 3.8;
  }

  function hasCenterlineControl(team) {
    for (const u of state.units) {
      if (u.hp <= 0 || u.team !== team) continue;
      if (team === "player" && u.x > CENTER_X + 30) return true;
      if (team === "enemy" && u.x < CENTER_X - 30) return true;
    }
    return false;
  }

  function getIncomePerSec(f) {
    if (f.gasPauseTimer > 0) return 0;
    const centerBonus = hasCenterlineControl(f.team) ? 3.0 : 0;
    return f.baseIncome + getGasBonusIncome(f) + centerBonus;
  }

  function getUnitDef(raceKey, unitKey) {
    return RACES[raceKey].units.find((u) => u.key === unitKey);
  }

  function buildUnitDeckUI() {
    const race = RACES[state.playerRace];
    ui.unitRosterRow.innerHTML = "";
    race.units.forEach((def, idx) => {
      const keyNum = idx === 9 ? "0" : String(idx + 1);
      const portraitUrl = SpriteEngine.buildPortraitDataUrl(def.key);
      const btn = document.createElement("button");
      btn.className = `build-card armor-${def.armorClass}${def.supportHeal ? " role-heal" : ""}`;
      btn.dataset.unitKey = def.key;
      btn.title = `[${keyNum}] ${def.name} (${def.role} • ${def.armorClass.toUpperCase()} • T${def.tier})`;
      btn.innerHTML = `
        <span class="card-key">${keyNum}</span>
        <span class="card-tier">T${def.tier}</span>
        <div class="card-portrait-wrap">
          <img class="card-portrait" src="${portraitUrl}" alt="${def.name}" />
        </div>
        <span class="card-name">${def.name}</span>
        <span class="card-role">${def.role}</span>
        <span class="card-cost"><span class="dot crystal-dot"></span><span>${def.cost}</span></span>
      `;
      btn.addEventListener("click", () => {
        pulseButton(btn);
        addUnitToWaveStack(state.player, def.key);
      });
      ui.unitRosterRow.appendChild(btn);
    });
    bindPressAnimations(ui.unitRosterRow);
  }

  function initGame() {
    if (state.mode === "lobby") {
      state.enemyRace = state.lobby.p2Race || "bugs";
    } else {
      const others = Object.keys(RACES).filter((r) => r !== state.playerRace);
      state.enemyRace = others[Math.floor(Math.random() * others.length)];
    }

    state.units = [];
    state.projectiles = [];
    state.particles = [];
    state.boomWaves = [];
    state.floatingTexts = [];
    state.matchStats = createMatchTracker();
    state.time = 0;
    state.waveNumber = 1;
    state.waveTimer = WAVE_INTERVAL;
    state.shake = 0;
    state.gameOver = false;
    state.paused = false;
    ui.postMatchPanel.classList.add("hidden");
    generateTerrainCraters();

    state.player = createFaction("player", state.playerRace, 260, WORLD_H / 2);
    state.enemy = createFaction("enemy", state.enemyRace, WORLD_W - 260, WORLD_H / 2);

    ui.playerRaceTag.textContent = RACES[state.playerRace].name;
    ui.enemyRaceTag.textContent = RACES[state.enemyRace].name;

    buildUnitDeckUI();

    state.camera.zoom = getDefaultZoomForViewport();
    setDockCollapsed(isCompactMobile());
    setAutoCam(true);
    centerCameraOn(CENTER_X, WORLD_H / 2);

    const pStarter = RACES[state.playerRace].units[0].key;
    const eStarter = RACES[state.enemyRace].units[0].key;
    state.player.waveStack.push(pStarter, pStarter);
    state.enemy.waveStack.push(eStarter, eStarter);

    updateHud();
  }

  let nextUnitId = 1;
  function spawnUnitFromKey(faction, unitKey, customX = null, customY = null) {
    const def = getUnitDef(faction.raceKey, unitKey);
    if (!def) return null;
    const techMult = 1 + (faction.tech - 1) * 0.18;
    const dir = faction.team === "player" ? 1 : -1;
    const laneOffset = (((nextUnitId * 7) % 7) - 3) * 26 + (Math.random() - 0.5) * 14;
    const frontLead = def.supportHeal ? 16 : 32;
    const spawnX = customX !== null
      ? customX
      : faction.baseX + dir * (BASE_RADIUS + def.radius + frontLead);
    const spawnY = customY !== null
      ? customY
      : Math.max(80, Math.min(WORLD_H - 80, faction.baseY + laneOffset));

    if (faction.team === "player") {
      state.matchStats.unitsDeployed += 1;
    }

    const unit = {
      id: nextUnitId++,
      team: faction.team,
      raceKey: faction.raceKey,
      type: def.key,
      name: def.name,
      hp: Math.round(def.hp * techMult),
      maxHp: Math.round(def.hp * techMult),
      speed: def.speed,
      range: def.range,
      damage: Math.round(def.damage * techMult),
      rate: def.rate,
      armorClass: def.armorClass,
      bonusVs: def.bonusVs,
      bonusMult: def.bonusMult,
      radius: def.radius,
      splash: def.splash,
      projectile: def.projectile,
      supportHeal: !!def.supportHeal,
      supply: def.supply,
      color: def.color,
      hasTurret: !!def.visual.hasTurret,
      x: spawnX,
      y: spawnY,
      vx: 0,
      vy: 0,
      angle: dir === 1 ? 0 : Math.PI,
      turretAngle: dir === 1 ? 0 : Math.PI,
      cooldown: Math.random() * 0.2,
      hitFlash: 0,
      recoil: 0,
      animTime: Math.random() * 10
    };
    resolveStructureCollisions(unit);
    state.units.push(unit);
    spawnBurst(spawnX, spawnY, def.color, 7);
    return unit;
  }

  function deployWaveStack(faction) {
    if (!faction || faction.waveStack.length === 0) return 0;
    let count = 0;
    for (const unitKey of faction.waveStack) {
      if (spawnUnitFromKey(faction, unitKey)) count += 1;
    }
    return count;
  }

  function runRoundWave() {
    if (!state.player || !state.enemy) return;
    const pCount = deployWaveStack(state.player);
    deployWaveStack(state.enemy);
    const completedWave = state.waveNumber;
    state.matchStats.wavesCleared += 1;
    state.waveNumber += 1;
    state.waveTimer = WAVE_INTERVAL;
    evaluateUnderdogBooms();
    if (pCount > 0) {
      showToast(`Round ${completedWave}: ${pCount} units pushing!`);
    }
  }

  function addUnitToWaveStack(faction, unitKey) {
    if (!faction || state.gameOver) return false;
    const def = getUnitDef(faction.raceKey, unitKey);
    if (!def) return false;
    if (faction.tech < def.tier) {
      if (faction.team === "player") showToast(`Requires Tech Tier ${def.tier}`);
      return false;
    }
    if (faction.crystals < def.cost) return false;

    faction.crystals -= def.cost;
    faction.waveStack.push(unitKey);
    if (faction.team === "player") {
      showToast(`+${def.name} stacked (${faction.waveStack.length}/round)`);
    }
    return true;
  }

  function buildGasRefinery(faction) {
    if (!faction || faction.gasCount >= faction.maxGas || faction.crystals < faction.gasCost) return false;
    faction.crystals -= faction.gasCost;
    faction.gasCount += 1;
    faction.gasCost = Math.round(faction.gasCost * 1.4);
    faction.gasPauseTimer = 1.6 + faction.gasCount * 0.6;

    if (faction.team === "player") {
      state.matchStats.gasBuilt += 1;
    }

    const pos = getGasRefineryPosition(faction, faction.gasCount - 1);
    spawnBurst(pos.x, pos.y, "#38bdf8", 14);
    if (faction.team === "player") {
      showToast(`Gas Refinery ${faction.gasCount}/${faction.maxGas} (+Income)`);
      spawnFloatingText(pos.x, pos.y - 24, `+GAS (${faction.gasCount}/${faction.maxGas})`, "#38bdf8");
    }
    return true;
  }

  function upgradeTech(faction) {
    if (!faction || faction.tech >= faction.maxTech || faction.crystals < faction.techCost) return false;
    faction.crystals -= faction.techCost;
    faction.tech += 1;
    faction.techCost = Math.round(faction.techCost * 1.55);
    for (const u of state.units) {
      if (u.team === faction.team) {
        u.maxHp = Math.round(u.maxHp * 1.18);
        u.hp = Math.min(u.maxHp, u.hp + 55);
        u.damage = Math.round(u.damage * 1.18);
      }
    }
    if (faction.team === "player") {
      showToast(`Tech Tier ${faction.tech} Unlocked! +18% Power`);
      spawnBurst(faction.baseX, faction.baseY, "#facc15", 22);
    }
    return true;
  }

  function triggerBoom(faction) {
    if (!faction || state.gameOver || faction.boomCharges <= 0) {
      if (faction && faction.team === "player") showToast("No BOOM Charges Left!");
      return false;
    }

    faction.boomCharges -= 1;
    if (faction.team === "player") {
      state.matchStats.boomsUsed += 1;
    }

    const isPlayer = faction.team === "player";
    const xStart = isPlayer ? 0 : CENTER_X;
    const xEnd = isPlayer ? CENTER_X : WORLD_W;

    let cleared = 0;
    for (const u of state.units) {
      if (u.hp <= 0 || u.team === faction.team) continue;
      const onFriendlyHalf = isPlayer ? u.x <= CENTER_X : u.x >= CENTER_X;
      const nearCenter = Math.abs(u.x - CENTER_X) <= 65;

      if (onFriendlyHalf) {
        u.hp = 0;
        cleared += 1;
        if (isPlayer) state.matchStats.enemiesKilled += 1;
        spawnBurst(u.x, u.y, "#38bdf8", 16);
      } else if (nearCenter) {
        damageUnit(u, Math.round(u.maxHp * 0.75), isPlayer);
      }
    }

    state.boomWaves.push({
      xStart,
      xEnd,
      timer: 0.9,
      maxTimer: 0.9,
      color: faction.race.boomColor
    });
    state.shake = Math.max(state.shake, 18);

    const midX = isPlayer ? CENTER_X * 0.5 : (CENTER_X + WORLD_W) * 0.5;
    spawnFloatingText(midX, WORLD_H * 0.45, `BOOM! (${cleared} CLEARED)`, "#7dd3fc");
    if (isPlayer) {
      showToast(`BOOM! Cleared ${cleared} enemies on your half`);
    }
    return true;
  }

  function damageUnit(unit, amount, creditedToPlayer = false) {
    const wasAlive = unit.hp > 0;
    unit.hp -= amount;
    unit.hitFlash = 0.12;
    if (wasAlive && unit.hp <= 0) {
      if (creditedToPlayer && unit.team === "enemy") {
        state.matchStats.enemiesKilled += 1;
      }
      spawnBurst(unit.x, unit.y, unit.color, 18);
      if (unit.armorClass !== "light") {
        state.shake = Math.max(state.shake, 6);
      }
    }
  }

  function damageSilo(faction, amount) {
    if (!faction.siloAlive) return;
    faction.siloHp = Math.max(0, faction.siloHp - amount);
    if (faction.siloHp <= 0) {
      faction.siloAlive = false;
      spawnBurst(faction.siloX, faction.siloY, "#38bdf8", 28);
      state.shake = Math.max(state.shake, 12);

      grantUnderdogBoom(faction, "SILO LOST");

      const attacker = faction.team === "player" ? state.enemy : state.player;
      attacker.crystals += 150;
      if (attacker.team === "player") state.matchStats.mineralsMined += 150;
      const heavyUnit = attacker.race.units.find((u) => u.armorClass === "heavy") || attacker.race.units[0];
      spawnUnitFromKey(attacker, heavyUnit.key, attacker.baseX + (attacker.team === "player" ? 90 : -90), attacker.baseY - 40);

      spawnFloatingText(faction.siloX, faction.siloY - 28, "SILO DOWN +150 MINERALS", "#4ade80");
      if (attacker.team === "player") showToast("Enemy Silo Destroyed! +150 Minerals!");
    }
  }

  function damageBase(faction, amount) {
    faction.hp = Math.max(0, faction.hp - amount);
    evaluateUnderdogBooms();
    if (faction.hp <= 0 && !state.gameOver) {
      endGame(faction.team === "enemy");
    }
  }

  function spawnBurst(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 145;
      state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        size: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  function endGame(playerWon) {
    state.gameOver = true;
    state.running = false;
    state.lobby.playerReady = false;

    if (playerWon) {
      careerStats.wins += 1;
      careerStats.streak += 1;
      careerStats.bestStreak = Math.max(careerStats.bestStreak, careerStats.streak);
    } else {
      careerStats.losses += 1;
      careerStats.streak = 0;
    }

    careerStats.totalKills += state.matchStats.enemiesKilled;
    careerStats.totalUnitsDeployed += state.matchStats.unitsDeployed;
    careerStats.totalBoomsUsed += state.matchStats.boomsUsed;
    careerStats.totalUnderdogBooms += state.matchStats.underdogBoomsEarned;
    careerStats.totalMineralsMined += Math.round(state.matchStats.mineralsMined);
    careerStats.wavesCleared += state.matchStats.wavesCleared;
    saveCareerStats(careerStats);
    renderCareerUI();

    ui.modalTitle.textContent = playerWon ? "VICTORY" : "DEFEAT";
    ui.modalDesc.textContent = playerWon
      ? `${RACES[state.enemyRace].name} Core neutralized. Sector secured by ${RACES[state.playerRace].name}.`
      : `Core integrity lost to ${RACES[state.enemyRace].name}. Match report logged to local command records.`;

    ui.outcomeBadge.textContent = playerWon ? "VICTORY CONFIRMED" : "CORE DESTROYED";
    ui.outcomeBadge.className = `outcome-badge ${playerWon ? "win" : "loss"}`;
    ui.matchDuration.textContent = `TIME ${formatDuration(state.time)} · W${state.waveNumber}`;

    const rows = [
      ["ENEMIES SLAIN", state.matchStats.enemiesKilled],
      ["UNITS DEPLOYED", state.matchStats.unitsDeployed],
      ["BOOMS TRIGGERED", state.matchStats.boomsUsed],
      ["UNDERDOG BOOMS", state.matchStats.underdogBoomsEarned],
      ["GAS REFINERIES", `${state.player.gasCount}/${state.player.maxGas}`],
      ["TECH TIER", `TIER ${state.player.tech}`]
    ];

    ui.matchStatsGrid.innerHTML = rows
      .map(
        ([label, val]) => `
        <div class="stat-tile">
          <span class="stat-tile-label">${label}</span>
          <span class="stat-tile-val">${val}</span>
        </div>`
      )
      .join("");

    ui.postMatchPanel.classList.remove("hidden");
    syncLobbyUI();
    ui.overlay.classList.remove("hidden");
  }

  function updateSoloAI(dt) {
    if (state.mode !== "solo") return;
    const ai = state.enemy, foe = state.player;
    const cfg = DIFFICULTY_CFG[state.difficulty];
    ai.aiTimer -= dt;
    if (ai.aiTimer > 0) return;
    ai.aiTimer = cfg.think;

    const def = (f, key) => getUnitDef(f.raceKey, key);
    const field = state.units.filter((u) => u.team === "player" && u.hp > 0);
    const threat = field.map((u) => def(foe, u.type)).concat(foe.waveStack.map((k) => def(foe, k))).filter(Boolean);
    const own = ai.waveStack.map((k) => def(ai, k)).filter(Boolean);
    const value = (list) => list.reduce((s, d) => s + d.cost, 0);

    const invaders = field.filter((u) => u.x > CENTER_X);
    const invValue = value(invaders.map((u) => def(foe, u.type)).filter(Boolean));
    const atCore = invaders.some((u) => u.x > ai.baseX - 450);
    if (ai.boomCharges > 0 && ((invValue >= cfg.boomAt && atCore) || invValue >= cfg.boomAt * 2)) {
      triggerBoom(ai);
    }

    const pressured = atCore || value(own) < value(foe.waveStack.map((k) => def(foe, k))) * (0.65 + cfg.smart * 0.45);

    if (!pressured) {
      if (ai.gasCount < cfg.maxGas && ai.crystals >= ai.gasCost && Math.random() < 0.65) {
        buildGasRefinery(ai);
        return;
      }
      const wantTech = ai.tech < ai.maxTech && state.waveNumber >= ai.tech * 3 && Math.random() < cfg.techChance;
      if (wantTech && ai.crystals >= ai.techCost) {
        upgradeTech(ai);
        return;
      }
    }

    const total = threat.reduce((s, d) => s + d.hp, 0) || 1;
    const share = (armor) => threat.reduce((s, d) => s + (d.armorClass === armor ? d.hp : 0), 0) / total;
    const score = (u) => {
      if (u.supportHeal) {
        const healerCount = own.filter((d) => d.supportHeal).length;
        return own.length >= 3 && healerCount < Math.max(1, Math.ceil(own.length / 4)) ? 12 : 0.2;
      }
      const tierPenalty = u.tier === 3 && state.waveNumber < 4 ? 0.55 : 1.0;
      const counter = 1 + share(u.bonusVs) * (u.bonusMult - 1) * 2.5;
      const splash = 1 + (u.splash / 100) * Math.min(1, threat.length / 7);
      return ((Math.sqrt((u.damage / u.rate) * u.hp) * counter * splash * (1 + u.range / 500) * tierPenalty) / u.cost);
    };

    for (let i = 0; i < cfg.buys; i++) {
      const unlocked = ai.race.units.filter((u) => u.tier <= ai.tech);
      const ranked = unlocked.map((u) => ({ u, s: score(u) * (0.8 + Math.random() * 0.4) }))
        .sort((x, y) => y.s - x.s);
      const pick = Math.random() < cfg.smart ? ranked[0].u : unlocked[Math.floor(Math.random() * unlocked.length)];
      if (ai.crystals < pick.cost || !addUnitToWaveStack(ai, pick.key)) break;
      own.push(pick);
    }
  }

  function updateAutoCamera(dt) {
    if (!state.autoCam || state.drag.active || state.pinch.active) return;

    let leadPlayerX = state.player.baseX + 180;
    let leadEnemyX = state.enemy.baseX - 180;
    let hasPlayer = false;
    let hasEnemy = false;

    for (const u of state.units) {
      if (u.hp <= 0) continue;
      if (u.team === "player") {
        if (!hasPlayer || u.x > leadPlayerX) leadPlayerX = u.x;
        hasPlayer = true;
      } else {
        if (!hasEnemy || u.x < leadEnemyX) leadEnemyX = u.x;
        hasEnemy = true;
      }
    }

    const focusX = hasPlayer && hasEnemy
      ? (leadPlayerX + leadEnemyX) * 0.5
      : hasPlayer
      ? leadPlayerX
      : hasEnemy
      ? leadEnemyX
      : CENTER_X;

    const viewW = state.camera.w / state.camera.zoom;
    const viewH = state.camera.h / state.camera.zoom;
    const targetX = focusX - viewW / 2;
    const focusY = state.isPortrait ? WORLD_H * 0.48 : WORLD_H * 0.5;
    const targetY = focusY - viewH / 2;

    state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 3.5);
    state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 3.5);
    clampCamera();
  }

  function resolveStructureCollisions(u) {
    if (u.armorClass === "air") return;
    const factions = [state.player, state.enemy].filter(Boolean);
    for (const f of factions) {
      const dxB = u.x - f.baseX;
      const dyB = u.y - f.baseY;
      const distB = Math.hypot(dxB, dyB);
      const minB = BASE_RADIUS + u.radius + 3;
      if (distB < minB) {
        const nx = distB > 0.001 ? dxB / distB : (f.team === "player" ? 1 : -1);
        const ny = distB > 0.001 ? dyB / distB : 0;
        u.x = f.baseX + nx * minB;
        u.y = f.baseY + ny * minB;
      }

      if (f.siloAlive) {
        const dxS = u.x - f.siloX;
        const dyS = u.y - f.siloY;
        const distS = Math.hypot(dxS, dyS);
        const minS = SILO_RADIUS + u.radius + 4;
        if (distS < minS) {
          const nx = distS > 0.001 ? dxS / distS : (f.team === "player" ? 1 : -1);
          const ny = distS > 0.001 ? dyS / distS : (u.y >= f.siloY ? 1 : -1);
          u.x = f.siloX + nx * minS;
          u.y = f.siloY + ny * minS;
        }
      }
    }
  }

  function findEnemiesInFrontOfCore(ownFaction) {
    const dir = ownFaction.team === "player" ? 1 : -1;
    const threats = [];
    for (const other of state.units) {
      if (other.team === ownFaction.team || other.hp <= 0) continue;
      // On the friendly side / in front of own core
      const onFriendlySide = dir === 1
        ? other.x <= ownFaction.baseX + 520
        : other.x >= ownFaction.baseX - 520;
      if (onFriendlySide) {
        threats.push(other);
      }
    }
    return threats;
  }

  function getHealerForwardTarget(healer, faction, defendTarget) {
    const dir = faction.team === "player" ? 1 : -1;
    if (defendTarget) {
      const safeX = defendTarget.x - dir * 75;
      const clampedX = dir === 1
        ? Math.max(healer.x, safeX)
        : Math.min(healer.x, safeX);
      return { x: clampedX, y: defendTarget.y + (((healer.id % 3) - 1) * 24) };
    }

    let leadX = null;
    let sumY = 0;
    let count = 0;

    for (const ally of state.units) {
      if (ally.team !== faction.team || ally.id === healer.id || ally.hp <= 0 || ally.supportHeal) continue;
      sumY += ally.y;
      count += 1;
      if (leadX === null) {
        leadX = ally.x;
      } else if (dir === 1 ? ally.x > leadX : ally.x < leadX) {
        leadX = ally.x;
      }
    }

    const forwardLimit = leadX !== null ? leadX - dir * 85 : healer.x + dir * 35;
    const targetX = dir === 1
      ? Math.max(healer.x, forwardLimit)
      : Math.min(healer.x, forwardLimit);
    const targetY = count > 0
      ? sumY / count + (((healer.id % 3) - 1) * 28)
      : faction.baseY + (((healer.id % 5) - 2) * 32);

    return { x: targetX, y: targetY };
  }

  function update(dt) {
    if (!state.running || state.paused) return;
    state.time += dt;
    if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 32);

    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) ui.toast.classList.add("hidden");
    }

    const panSpeed = (560 / state.camera.zoom) * dt;
    let manualKeyPan = false;
    if (state.keys["KeyW"] || state.keys["ArrowUp"]) { state.camera.y -= panSpeed; manualKeyPan = true; }
    if (state.keys["KeyS"] || state.keys["ArrowDown"]) { state.camera.y += panSpeed; manualKeyPan = true; }
    if (state.keys["KeyA"] || state.keys["ArrowLeft"]) { state.camera.x -= panSpeed; manualKeyPan = true; }
    if (state.keys["KeyD"] || state.keys["ArrowRight"]) { state.camera.x += panSpeed; manualKeyPan = true; }
    if (manualKeyPan && state.autoCam) setAutoCam(false);
    clampCamera();

    for (const f of [state.player, state.enemy]) {
      if (f.gasPauseTimer > 0) f.gasPauseTimer = Math.max(0, f.gasPauseTimer - dt);
    }

    const pIncome = getIncomePerSec(state.player);
    const eMult = state.mode === "solo" ? DIFFICULTY_CFG[state.difficulty].aiIncomeMult : 1.0;
    const eIncome = getIncomePerSec(state.enemy) * eMult;
    const pGain = pIncome * dt;
    state.player.crystals += pGain;
    state.matchStats.mineralsMined += pGain;
    state.enemy.crystals += eIncome * dt;

    state.waveTimer -= dt;
    if (state.waveTimer <= 0) {
      runRoundWave();
    }

    updateSoloAI(dt);

    for (let i = state.units.length - 1; i >= 0; i--) {
      const u = state.units[i];
      if (u.hp <= 0) {
        state.units.splice(i, 1);
        continue;
      }

      if (u.hitFlash > 0) u.hitFlash -= dt;
      if (u.recoil > 0) u.recoil = Math.max(0, u.recoil - dt * 18);
      u.cooldown -= dt;

      const dir = u.team === "player" ? 1 : -1;
      const ownFaction = u.team === "player" ? state.player : state.enemy;
      const enemyFaction = u.team === "player" ? state.enemy : state.player;
      const coreThreats = findEnemiesInFrontOfCore(ownFaction);

      let target = null;
      let targetStructure = null;
      let destX = u.x;
      let destY = u.y;
      let shouldMove = false;
      let holdForCoreDefense = false;

      if (u.supportHeal) {
        let lowestRatio = 0.96;
        for (const ally of state.units) {
          if (ally.team !== u.team || ally.id === u.id || ally.hp <= 0 || ally.hp >= ally.maxHp) continue;
          const d = Math.hypot(ally.x - u.x, ally.y - u.y);
          if (d <= u.range) {
            const ratio = ally.hp / ally.maxHp;
            if (ratio < lowestRatio) {
              lowestRatio = ratio;
              target = ally;
            }
          }
        }

        if (target) {
          u.angle = Math.atan2(target.y - u.y, target.x - u.x);
          if (u.cooldown <= 0) {
            healAlly(u, target);
          }
        } else {
          u.angle = dir === 1 ? 0 : Math.PI;
        }

        const defendThreat = coreThreats.length > 0 ? coreThreats[0] : null;
        if (defendThreat) {
          // Stay behind friendly defenders while core is under threat; do not march past defenders
          const forwardGoal = getHealerForwardTarget(u, ownFaction, defendThreat);
          const forwardDelta = (forwardGoal.x - u.x) * dir;
          if (forwardDelta > 14 && Math.abs(u.x - defendThreat.x) > 120) {
            destX = forwardGoal.x;
            destY = forwardGoal.y;
            shouldMove = true;
          } else {
            holdForCoreDefense = true;
          }
        } else {
          const forwardGoal = getHealerForwardTarget(u, ownFaction, null);
          const forwardDelta = (forwardGoal.x - u.x) * dir;
          const yDelta = forwardGoal.y - u.y;
          if (forwardDelta > 14 || Math.abs(yDelta) > 22) {
            destX = forwardGoal.x;
            destY = forwardGoal.y;
            shouldMove = true;
          }
        }
      } else {
        // First fight enemies in front of the core before moving forward
        if (coreThreats.length > 0) {
          let nearestThreat = null;
          let bestDist = Infinity;
          for (const t of coreThreats) {
            const d = Math.hypot(t.x - u.x, t.y - u.y);
            if (d < bestDist) {
              bestDist = d;
              nearestThreat = t;
            }
          }
          if (nearestThreat) {
            target = nearestThreat;
            const d = Math.hypot(target.x - u.x, target.y - u.y);
            const desiredAngle = Math.atan2(target.y - u.y, target.x - u.x);
            if (u.hasTurret) u.turretAngle = desiredAngle;
            else u.angle = desiredAngle;

            if (d <= u.range) {
              if (u.cooldown <= 0) fireAtUnit(u, target);
              holdForCoreDefense = true;
            } else {
              // Move toward the core threat (clamped to forward/lateral lane) to engage it
              destX = target.x;
              destY = target.y;
              shouldMove = true;
            }
          }
        } else {
          // No enemies in front of the core: look for nearby targets along advance or push forward
          let bestDist = Infinity;
          const aggroRange = u.range + 140;
          for (const other of state.units) {
            if (other.team === u.team || other.hp <= 0) continue;
            const d = Math.hypot(other.x - u.x, other.y - u.y);
            if (d < aggroRange && d < bestDist) {
              bestDist = d;
              target = other;
            }
          }

          if (!target) {
            targetStructure = enemyFaction.siloAlive ? "silo" : "core";
          }

          if (target) {
            const d = Math.hypot(target.x - u.x, target.y - u.y);
            const desiredAngle = Math.atan2(target.y - u.y, target.x - u.x);
            if (u.hasTurret) u.turretAngle = desiredAngle;
            else u.angle = desiredAngle;

            if (d > u.range) {
              destX = target.x;
              destY = target.y;
              shouldMove = true;
            } else if (u.cooldown <= 0) {
              fireAtUnit(u, target);
            }
          } else if (targetStructure) {
            const sx = targetStructure === "silo" ? enemyFaction.siloX : enemyFaction.baseX;
            const sy = targetStructure === "silo" ? enemyFaction.siloY : enemyFaction.baseY;
            const sr = targetStructure === "silo" ? SILO_RADIUS : BASE_RADIUS;
            const d = Math.hypot(sx - u.x, sy - u.y);
            const desiredAngle = Math.atan2(sy - u.y, sx - u.x);
            if (u.hasTurret) u.turretAngle = desiredAngle;
            else u.angle = desiredAngle;

            if (d > u.range + sr - 8) {
              destX = sx;
              destY = sy;
              shouldMove = true;
            } else if (u.cooldown <= 0) {
              fireAtStructure(u, enemyFaction, targetStructure, sx, sy);
            }
          }
        }
      }

      let sepX = 0;
      let sepY = 0;
      for (const other of state.units) {
        if (other.id === u.id || other.hp <= 0) continue;
        if ((u.armorClass === "air") !== (other.armorClass === "air")) continue;
        const dx = u.x - other.x;
        const dy = u.y - other.y;
        const dist = Math.hypot(dx, dy);
        const minDist = u.radius + other.radius + 11;
        if (dist > 0.001 && dist < minDist) {
          const push = (minDist - dist) / minDist;
          sepX += (dx / dist) * push * 75;
          sepY += (dy / dist) * push * 95;
        }
      }

      let moveVx = 0;
      let moveVy = 0;
      if (shouldMove && !holdForCoreDefense) {
        const a = Math.atan2(destY - u.y, destX - u.x);
        const spdMult = u.supportHeal ? 0.92 : 1.0;
        moveVx = Math.cos(a) * u.speed * spdMult + sepX * 0.35;
        moveVy = Math.sin(a) * u.speed * spdMult + sepY;
        // Forward-only horizontal movement (never move backward toward own base)
        if (dir === 1 && moveVx < 0) moveVx = 0;
        if (dir === -1 && moveVx > 0) moveVx = 0;
        u.angle = a;
        if (!target && !targetStructure && u.hasTurret) {
          u.turretAngle = a;
        }
      } else {
        // Gentle lateral/forward separation without pushing backward
        moveVx = dir === 1 ? Math.max(0, sepX * 0.2) : Math.min(0, sepX * 0.2);
        moveVy = sepY * 0.45;
      }

      u.vx = moveVx;
      u.vy = moveVy;
      u.x = Math.max(55, Math.min(WORLD_W - 55, u.x + moveVx * dt));
      u.y = Math.max(55, Math.min(WORLD_H - 55, u.y + moveVy * dt));
      resolveStructureCollisions(u);

      const speedMag = Math.hypot(moveVx, moveVy);
      if (speedMag > 12 || u.armorClass === "air") {
        u.animTime += dt * (u.armorClass === "air" ? 12 : Math.max(4, speedMag * 0.11));
      }
    }

    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life <= 0) {
        if (p.splash > 0) spawnBurst(p.x, p.y, p.color, 10);
        state.projectiles.splice(i, 1);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vx *= 0.94;
      pt.vy *= 0.94;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    for (let i = state.boomWaves.length - 1; i >= 0; i--) {
      state.boomWaves[i].timer -= dt;
      if (state.boomWaves[i].timer <= 0) state.boomWaves.splice(i, 1);
    }

    for (let i = state.floatingTexts.length - 1; i >= 0; i--) {
      const ft = state.floatingTexts[i];
      ft.life -= dt;
      ft.y -= 28 * dt;
      if (ft.life <= 0) state.floatingTexts.splice(i, 1);
    }

    updateAutoCamera(dt);
    updateHud();
  }

  function healAlly(healer, ally) {
    healer.cooldown = healer.rate;
    healer.recoil = 2.5;
    const healed = Math.min(ally.maxHp - ally.hp, healer.damage);
    ally.hp = Math.min(ally.maxHp, ally.hp + healer.damage);
    spawnProjectile(healer.x, healer.y, ally.x, ally.y, healer.color, 0, "heal");
    spawnBurst(ally.x, ally.y, "#4ade80", 5);
    if (healed >= 12 && Math.random() < 0.3) {
      spawnFloatingText(ally.x, ally.y - 20, `+${healed}`, "#4ade80");
    }
  }

  function fireAtUnit(attacker, target) {
    attacker.cooldown = attacker.rate;
    attacker.recoil = 4.5;
    let dmg = attacker.damage;
    if (attacker.bonusVs === target.armorClass) {
      dmg = Math.round(dmg * attacker.bonusMult);
    }

    const fromPlayer = attacker.team === "player";
    const aimAngle = attacker.hasTurret ? attacker.turretAngle : attacker.angle;
    const muzzleX = attacker.x + Math.cos(aimAngle) * (attacker.radius + 8);
    const muzzleY = attacker.y + Math.sin(aimAngle) * (attacker.radius + 8);
    spawnBurst(muzzleX, muzzleY, "#fef08a", 3);
    spawnProjectile(muzzleX, muzzleY, target.x, target.y, attacker.color, attacker.splash, attacker.projectile);

    if (attacker.splash > 0) {
      for (const other of state.units) {
        if (other.team === attacker.team || other.hp <= 0) continue;
        const d = Math.hypot(other.x - target.x, other.y - target.y);
        if (d <= attacker.splash) {
          damageUnit(other, Math.round(dmg * (d < 14 ? 1 : 0.6)), fromPlayer);
        }
      }
    } else {
      damageUnit(target, dmg, fromPlayer);
    }
  }

  function fireAtStructure(attacker, targetFaction, kind, sx, sy) {
    attacker.cooldown = attacker.rate;
    attacker.recoil = 4.5;
    const aimAngle = attacker.hasTurret ? attacker.turretAngle : attacker.angle;
    const muzzleX = attacker.x + Math.cos(aimAngle) * (attacker.radius + 8);
    const muzzleY = attacker.y + Math.sin(aimAngle) * (attacker.radius + 8);
    spawnProjectile(muzzleX, muzzleY, sx, sy, attacker.color, attacker.splash, attacker.projectile);
    if (kind === "silo") damageSilo(targetFaction, attacker.damage);
    else damageBase(targetFaction, attacker.damage);
  }

  function spawnProjectile(x1, y1, x2, y2, color, splash, kind) {
    const dist = Math.max(1, Math.hypot(x2 - x1, y2 - y1));
    const speed = kind === "rail" ? 1150 : kind === "shell" ? 640 : 880;
    const life = Math.min(0.32, dist / speed);
    state.projectiles.push({
      x: x1,
      y: y1,
      vx: ((x2 - x1) / dist) * speed,
      vy: ((y2 - y1) / dist) * speed,
      life,
      color,
      splash,
      kind
    });
  }

  function render() {
    const { w, h, x: camX, y: camY, zoom } = state.camera;
    const viewW = w / zoom;
    const viewH = h / zoom;

    ctx.fillStyle = "#060b16";
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.scale(zoom, zoom);
    const shakeX = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    const shakeY = state.shake > 0 ? (Math.random() - 0.5) * state.shake : 0;
    ctx.translate(-camX + shakeX, -camY + shakeY);

    const gridSize = 80;
    ctx.strokeStyle = "rgba(56, 189, 248, 0.065)";
    ctx.lineWidth = 1;
    const startX = Math.floor(camX / gridSize) * gridSize;
    const startY = Math.floor(camY / gridSize) * gridSize;
    for (let gx = startX; gx < camX + viewW + gridSize; gx += gridSize) {
      ctx.beginPath();
      ctx.moveTo(gx, camY);
      ctx.lineTo(gx, camY + viewH);
      ctx.stroke();
    }
    for (let gy = startY; gy < camY + viewH + gridSize; gy += gridSize) {
      ctx.beginPath();
      ctx.moveTo(camX, gy);
      ctx.lineTo(camX + viewW, gy);
      ctx.stroke();
    }

    for (const c of state.craters) {
      ctx.fillStyle = "rgba(2, 6, 15, 0.45)";
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(56, 189, 248, 0.05)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(56, 189, 248, 0.25)";
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 12]);
    ctx.beginPath();
    ctx.moveTo(CENTER_X, 40);
    ctx.lineTo(CENTER_X, WORLD_H - 40);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = "rgba(125, 211, 252, 0.45)";
    ctx.font = "700 11px Rajdhani, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CENTERLINE // +INCOME", CENTER_X, 56);

    ctx.strokeStyle = "rgba(56, 189, 248, 0.3)";
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, WORLD_W - 40, WORLD_H - 40);

    if (state.player && state.enemy) {
      drawFactionBase(state.player);
      drawFactionBase(state.enemy);
    }

    for (const u of state.units) {
      if (u.armorClass !== "air") drawUnit(u);
    }
    for (const u of state.units) {
      if (u.armorClass === "air") drawUnit(u);
    }

    for (const p of state.projectiles) {
      ctx.save();
      ctx.strokeStyle = p.color;
      ctx.fillStyle = p.color;
      if (p.kind === "shell" || p.kind === "acid") {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.kind === "shell" ? 4.2 : 3.6, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.lineWidth = p.kind === "rail" ? 3.5 : 2.5;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.024, p.y - p.vy * 0.024);
        ctx.stroke();
      }
      ctx.restore();
    }

    for (const pt of state.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    for (const bw of state.boomWaves) {
      const ratio = bw.timer / bw.maxTimer;
      ctx.save();
      ctx.fillStyle = `rgba(56, 189, 248, ${0.32 * ratio})`;
      ctx.fillRect(bw.xStart, 0, bw.xEnd - bw.xStart, WORLD_H);
      ctx.strokeStyle = bw.color;
      ctx.lineWidth = 4 * ratio;
      ctx.strokeRect(bw.xStart, 0, bw.xEnd - bw.xStart, WORLD_H);
      ctx.restore();
    }

    ctx.font = "700 14px Rajdhani, sans-serif";
    ctx.textAlign = "center";
    for (const ft of state.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();
    renderMinimap();
  }

  function renderMinimap() {
    const mw = minimapCanvas.width;
    const mh = minimapCanvas.height;
    const sx = mw / WORLD_W;
    const sy = mh / WORLD_H;

    miniCtx.clearRect(0, 0, mw, mh);
    miniCtx.fillStyle = "rgba(6, 11, 22, 0.9)";
    miniCtx.fillRect(0, 0, mw, mh);

    miniCtx.strokeStyle = "rgba(56, 189, 248, 0.32)";
    miniCtx.beginPath();
    miniCtx.moveTo(CENTER_X * sx, 0);
    miniCtx.lineTo(CENTER_X * sx, mh);
    miniCtx.stroke();

    if (state.player && state.enemy) {
      miniCtx.fillStyle = "#38bdf8";
      miniCtx.fillRect(state.player.baseX * sx - 3, state.player.baseY * sy - 3, 6, 6);
      miniCtx.fillStyle = "#fb7185";
      miniCtx.fillRect(state.enemy.baseX * sx - 3, state.enemy.baseY * sy - 3, 6, 6);
    }

    for (const u of state.units) {
      miniCtx.fillStyle = u.team === "player" ? "#7dd3fc" : "#fda4af";
      miniCtx.fillRect(u.x * sx - 1.2, u.y * sy - 1.2, 2.4, 2.4);
    }

    const viewW = state.camera.w / state.camera.zoom;
    const viewH = state.camera.h / state.camera.zoom;
    miniCtx.strokeStyle = "rgba(255, 255, 255, 0.75)";
    miniCtx.lineWidth = 1.2;
    miniCtx.strokeRect(
      state.camera.x * sx,
      state.camera.y * sy,
      Math.min(mw, viewW * sx),
      Math.min(mh, viewH * sy)
    );
  }

  function drawFactionBase(f) {
    const isPlayer = f.team === "player";
    const mainColor = isPlayer ? "#0284c7" : "#e11d48";
    const glowColor = isPlayer ? "#38bdf8" : "#fb7185";

    for (let g = 0; g < f.gasCount; g++) {
      const pos = getGasRefineryPosition(f, g);

      ctx.strokeStyle = isPlayer ? "rgba(56, 189, 248, 0.65)" : "rgba(251, 113, 133, 0.65)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(f.baseX, f.baseY);
      ctx.lineTo(pos.x, pos.y);
      ctx.stroke();

      ctx.fillStyle = "#082f49";
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = glowColor;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, 4.5 + Math.sin(state.time * 6 + g) * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (f.siloAlive) {
      ctx.fillStyle = isPlayer ? "#0c2d48" : "#3b1224";
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(f.siloX, f.siloY, SILO_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#bae6fd";
      ctx.font = "700 11px Rajdhani, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("SILO", f.siloX, f.siloY - SILO_RADIUS - 13);

      const sPct = Math.max(0, f.siloHp / f.siloMaxHp);
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(f.siloX - 28, f.siloY - SILO_RADIUS - 9, 56, 5);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(f.siloX - 28, f.siloY - SILO_RADIUS - 9, 56 * sPct, 5);
    }

    SpriteEngine.drawStatic(ctx, `core_${f.team}`, f.baseX, f.baseY);

    ctx.save();
    ctx.translate(f.baseX, f.baseY);
    ctx.rotate(state.time * 0.7);
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([14, 10]);
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    const pulse = 10 + Math.sin(state.time * 4) * 2.5;
    ctx.fillStyle = mainColor;
    ctx.beginPath();
    ctx.arc(f.baseX, f.baseY, pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px Rajdhani, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${f.race.name} CORE`, f.baseX, f.baseY - BASE_RADIUS - 26);

    const barW = 108;
    const pct = f.hp / f.maxHp;
    ctx.fillStyle = "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(f.baseX - barW / 2, f.baseY - BASE_RADIUS - 20, barW, 8);
    ctx.fillStyle = isPlayer ? "#4ade80" : "#f87171";
    ctx.fillRect(f.baseX - barW / 2, f.baseY - BASE_RADIUS - 20, barW * pct, 8);
  }

  function drawUnit(u) {
    const isPlayer = u.team === "player";
    const fullKey = `${u.type}_${u.team}`;

    ctx.strokeStyle = isPlayer ? "rgba(56, 189, 248, 0.42)" : "rgba(248, 113, 113, 0.45)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(u.x, u.y + (u.armorClass === "air" ? 12 : 2), u.radius + 3, 0, Math.PI * 2);
    ctx.stroke();

    if (u.hasTurret) {
      const hullSheet = SpriteEngine.cache[fullKey];
      const turretImg = SpriteEngine.cache[`${fullKey}_turret`];
      SpriteEngine.drawSheetFrame(ctx, hullSheet, u.animTime, u.x, u.y, u.angle);

      if (turretImg) {
        const rx = -Math.cos(u.turretAngle) * u.recoil;
        const ry = -Math.sin(u.turretAngle) * u.recoil;
        ctx.save();
        ctx.translate(u.x + rx, u.y + ry);
        ctx.rotate(u.turretAngle);
        ctx.drawImage(turretImg, -turretImg.width / 2, -turretImg.height / 2);
        ctx.restore();
      }
    } else if (u.armorClass === "air") {
      const bob = Math.sin(state.time * 5 + u.id) * 2.5;
      const sheet = SpriteEngine.cache[fullKey];
      SpriteEngine.drawSheetFrame(ctx, sheet, u.animTime, u.x, u.y - 6 + bob, u.angle);
    } else {
      const sheet = SpriteEngine.cache[fullKey];
      const rx = -Math.cos(u.angle) * (u.recoil * 0.4);
      const ry = -Math.sin(u.angle) * (u.recoil * 0.4);
      SpriteEngine.drawSheetFrame(ctx, sheet, u.animTime, u.x + rx, u.y + ry, u.angle);
    }

    if (u.hitFlash > 0) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
      ctx.beginPath();
      ctx.arc(u.x, u.y, u.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    if (u.hp < u.maxHp) {
      const w = u.radius * 2;
      const pct = Math.max(0, u.hp / u.maxHp);
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.fillRect(u.x - w / 2, u.y - u.radius - 11, w, 4);
      ctx.fillStyle = isPlayer ? "#4ade80" : "#f87171";
      ctx.fillRect(u.x - w / 2, u.y - u.radius - 11, w * pct, 4);
    }
  }

  function updateWaveStackTracker(p) {
    const total = p.waveStack.length;
    ui.waveStackTotal.textContent = `${total} / ROUND`;

    if (total === 0) {
      ui.waveStackBreakdown.textContent = "Empty — tap UNITS to stack";
      return;
    }

    const counts = new Map();
    for (const unitKey of p.waveStack) {
      counts.set(unitKey, (counts.get(unitKey) || 0) + 1);
    }

    const parts = [];
    for (const [unitKey, count] of counts.entries()) {
      const def = getUnitDef(p.raceKey, unitKey);
      if (def) parts.push(`${def.name} ×${count}`);
    }
    ui.waveStackBreakdown.textContent = parts.join(" · ");
  }

  function updateHud() {
    if (!state.player) return;
    const p = state.player;
    const e = state.enemy;
    const rate = getIncomePerSec(p);

    ui.crystalCount.textContent = Math.floor(p.crystals);
    if (p.gasPauseTimer > 0) {
      ui.incomeRate.textContent = `PAUSE ${p.gasPauseTimer.toFixed(1)}s`;
      ui.incomeRate.classList.add("paused-rate");
    } else {
      ui.incomeRate.textContent = `+${rate.toFixed(rate % 1 === 0 ? 0 : 1)}/s`;
      ui.incomeRate.classList.remove("paused-rate");
    }

    const remaining = Math.max(0, state.waveTimer);
    ui.waveLabel.textContent = `W${state.waveNumber}`;
    ui.waveTimer.textContent = `${remaining.toFixed(1)}s`;
    if (ui.waveProgressFill) {
      const pct = Math.max(0, Math.min(100, (remaining / WAVE_INTERVAL) * 100));
      ui.waveProgressFill.style.width = `${pct}%`;
    }

    updateWaveStackTracker(p);

    ui.playerCoreHp.textContent = `${Math.ceil((p.hp / p.maxHp) * 100)}%`;
    ui.enemyCoreHp.textContent = `${Math.ceil((e.hp / e.maxHp) * 100)}%`;

    ui.gasLabel.textContent = `GAS ${p.gasCount}/${p.maxGas}`;
    ui.costGas.textContent = p.gasCount >= p.maxGas ? "MAX" : p.gasCost;
    ui.btnBuildGas.disabled = p.gasCount >= p.maxGas || p.crystals < p.gasCost;
    ui.btnBuildGas.classList.toggle("affordable", !ui.btnBuildGas.disabled);

    ui.techLabel.textContent = p.tech >= p.maxTech ? "MAX" : `TECH ${p.tech === 1 ? "I" : "II"}`;
    ui.costTech.textContent = p.tech >= p.maxTech ? "MAX" : p.techCost;
    ui.btnUpgradeTech.disabled = p.tech >= p.maxTech || p.crystals < p.techCost;
    ui.btnUpgradeTech.classList.toggle("affordable", !ui.btnUpgradeTech.disabled);

    const cards = ui.unitRosterRow.querySelectorAll(".build-card");
    cards.forEach((btn) => {
      const def = getUnitDef(p.raceKey, btn.dataset.unitKey);
      if (!def) return;
      const locked = p.tech < def.tier;
      const canAfford = !locked && p.crystals >= def.cost;
      btn.disabled = !canAfford;
      btn.classList.toggle("locked", locked);
      btn.classList.toggle("affordable", canAfford);
    });

    ui.boomCharges.textContent = String(p.boomCharges);
    ui.btnBoom.disabled = p.boomCharges <= 0;
  }

  minimapCanvas.addEventListener("pointerdown", (e) => {
    e.stopPropagation();
    setAutoCam(false);
    const rect = minimapCanvas.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    centerCameraOn(rx * WORLD_W, ry * WORLD_H);
  });

  canvas.addEventListener("pointerdown", (e) => {
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (state.pointers.size === 2) {
      const [p1, p2] = Array.from(state.pointers.values());
      state.pinch.active = true;
      state.pinch.startDist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      state.pinch.startZoom = state.camera.zoom;
      state.drag.active = false;
    } else if (state.pointers.size === 1) {
      state.drag.active = true;
      state.drag.moved = false;
      state.drag.startX = e.clientX;
      state.drag.startY = e.clientY;
      state.drag.camStartX = state.camera.x;
      state.drag.camStartY = state.camera.y;
    }
  });

  window.addEventListener("pointermove", (e) => {
    if (!state.pointers.has(e.pointerId)) return;
    state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (state.pinch.active && state.pointers.size === 2) {
      const [p1, p2] = Array.from(state.pointers.values());
      const dist = Math.max(1, Math.hypot(p2.x - p1.x, p2.y - p1.y));
      const midScreenX = (p1.x + p2.x) * 0.5;
      const midScreenY = (p1.y + p2.y) * 0.5;

      const worldBeforeX = state.camera.x + midScreenX / state.camera.zoom;
      const worldBeforeY = state.camera.y + midScreenY / state.camera.zoom;

      state.camera.zoom = state.pinch.startZoom * (dist / state.pinch.startDist);
      clampCamera();

      state.camera.x = worldBeforeX - midScreenX / state.camera.zoom;
      state.camera.y = worldBeforeY - midScreenY / state.camera.zoom;
      clampCamera();
      return;
    }

    if (state.drag.active && state.pointers.size === 1) {
      const dx = e.clientX - state.drag.startX;
      const dy = e.clientY - state.drag.startY;
      if (Math.hypot(dx, dy) > 8) {
        if (state.autoCam) setAutoCam(false);
        state.drag.moved = true;
        state.camera.x = state.drag.camStartX - dx / state.camera.zoom;
        state.camera.y = state.drag.camStartY - dy / state.camera.zoom;
        clampCamera();
      }
    }
  });

  function releasePointer(e) {
    state.pointers.delete(e.pointerId);
    if (state.pointers.size < 2) state.pinch.active = false;
    if (state.pointers.size === 0) state.drag.active = false;
  }

  window.addEventListener("pointerup", releasePointer);
  window.addEventListener("pointercancel", releasePointer);

  canvas.addEventListener("wheel", (e) => {
    if (!state.running || state.paused) return;
    e.preventDefault();
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      const worldBeforeX = state.camera.x + e.clientX / state.camera.zoom;
      const worldBeforeY = state.camera.y + e.clientY / state.camera.zoom;
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      state.camera.zoom *= factor;
      clampCamera();
      state.camera.x = worldBeforeX - e.clientX / state.camera.zoom;
      state.camera.y = worldBeforeY - e.clientY / state.camera.zoom;
      clampCamera();
    }
  }, { passive: false });

  ui.btnToggleDock.addEventListener("click", () => {
    pulseButton(ui.btnToggleDock);
    setDockCollapsed(!state.dockCollapsed);
  });
  ui.btnCamMode.addEventListener("click", () => {
    pulseButton(ui.btnCamMode);
    setAutoCam(!state.autoCam);
  });
  ui.waveStackPanel.addEventListener("click", () => {
    ui.waveStackPanel.classList.toggle("expanded");
  });

  ui.btnBuildGas.addEventListener("click", () => {
    pulseButton(ui.btnBuildGas);
    buildGasRefinery(state.player);
  });
  ui.btnUpgradeTech.addEventListener("click", () => {
    pulseButton(ui.btnUpgradeTech);
    upgradeTech(state.player);
  });
  ui.btnBoom.addEventListener("click", () => {
    pulseButton(ui.btnBoom);
    triggerBoom(state.player);
  });

  ui.btnResetStats.addEventListener("click", () => {
    careerStats = { ...DEFAULT_CAREER };
    saveCareerStats(careerStats);
    renderCareerUI();
    showToast("Local career stats reset");
  });

  ui.tabSolo.addEventListener("click", () => setMode("solo"));
  ui.tabLobby.addEventListener("click", () => setMode("lobby"));

  ui.btnReadyToggle.addEventListener("click", () => {
    state.lobby.playerReady = !state.lobby.playerReady;
    broadcastLobbyState();
    syncLobbyUI();
  });

  ui.btnNewCode.addEventListener("click", () => {
    state.lobby.code = generateRoomCode();
    state.lobby.playerReady = false;
    state.lobby.p2Connected = false;
    state.lobby.p2Ready = false;
    broadcastLobbyState();
    syncLobbyUI();
  });

  ui.btnSimJoin.addEventListener("click", () => {
    if (!state.lobby.p2Connected) {
      state.lobby.p2Connected = true;
      state.lobby.p2Ready = true;
      showToast("Player 2 joined 1v1 lobby and readied up");
    } else {
      state.lobby.p2Ready = !state.lobby.p2Ready;
    }
    syncLobbyUI();
  });

  ui.btnPause.addEventListener("click", () => {
    if (state.gameOver) return;
    state.paused = !state.paused;
    if (state.paused) {
      ui.modalTitle.textContent = "PAUSED";
      ui.postMatchPanel.classList.add("hidden");
      syncLobbyUI();
      ui.overlay.classList.remove("hidden");
    } else {
      ui.overlay.classList.add("hidden");
    }
  });

  ui.btnStart.addEventListener("click", () => {
    if (state.mode === "lobby") {
      const bothReady = state.lobby.p2Connected && state.lobby.playerReady && state.lobby.p2Ready;
      if (!bothReady) return;
    }
    if (state.paused && !state.gameOver) {
      state.paused = false;
      ui.overlay.classList.add("hidden");
      return;
    }
    ui.modalTitle.textContent = "WAVESTRIKE";
    ui.overlay.classList.add("hidden");
    state.running = true;
    initGame();
  });

  document.querySelectorAll(".faction-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".faction-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.playerRace = btn.dataset.race;
      broadcastLobbyState();
      syncLobbyUI();
    });
  });

  document.querySelectorAll(".diff-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".diff-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.difficulty = btn.dataset.diff;
    });
  });

  window.addEventListener("keydown", (e) => {
    state.keys[e.code] = true;
    if (e.code === "Escape" && state.running) {
      pulseButton(ui.btnPause);
      ui.btnPause.click();
      return;
    }
    if (!state.running || state.paused) return;

    if (e.code === "Tab") {
      e.preventDefault();
      pulseButton(ui.btnToggleDock);
      setDockCollapsed(!state.dockCollapsed);
    }
    if (e.code === "KeyQ") {
      pulseButton(ui.btnBuildGas);
      buildGasRefinery(state.player);
    }
    if (e.code === "KeyT") {
      pulseButton(ui.btnUpgradeTech);
      upgradeTech(state.player);
    }
    if (e.code === "KeyB" || e.code === "Space") {
      e.preventDefault();
      pulseButton(ui.btnBoom);
      triggerBoom(state.player);
    }

    const digitMap = {
      Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4,
      Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8, Digit0: 9
    };
    if (e.code in digitMap) {
      const def = RACES[state.playerRace].units[digitMap[e.code]];
      if (def) {
        const card = ui.unitRosterRow.querySelector(`[data-unit-key="${def.key}"]`);
        if (card) pulseButton(card);
        addUnitToWaveStack(state.player, def.key);
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    state.keys[e.code] = false;
  });

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  bindPressAnimations(document);
  renderCareerUI();
  window.addEventListener("resize", resize);
  resize();
  generateTerrainCraters();
  syncLobbyUI();
  requestAnimationFrame(loop);
})();