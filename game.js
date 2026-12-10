/**
 * WAVESTRIKE // Tactile Button Animations & Portrait Landscape-Framing Camera
 * - Spring + sheen press animation on buttons & unit cards (pointer + keyboard)
 * - Portrait mode frames the wide battlefield horizontally like landscape
 * - Pinch-to-zoom, drag-to-pan, and Auto-Frontline camera
 */

(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const miniCtx = minimapCanvas.getContext("2d");

  SpriteEngine.init();

  const RACES = {
    humans: {
      id: "humans",
 name: "HUMANS",
 boomColor: "#38bdf8",
 units: [
   { key: "h_ranger",    name: "RANGER",      icon: "🔫", tier: 1, cost: 40,  supply: 1, hp: 95,  speed: 98,  range: 145, damage: 15, rate: 0.72, armorClass: "light", bonusVs: "air",   bonusMult: 1.5,  radius: 13, splash: 0,  projectile: "bullet",  color: "#38bdf8", visual: { body: "infantry", weapon: "rifle",  scale: 0.96 } },
 { key: "h_breacher",  name: "BREACHER",    icon: "🔥", tier: 1, cost: 55,  supply: 1, hp: 145, speed: 92,  range: 75,  damage: 24, rate: 0.90, armorClass: "light", bonusVs: "light", bonusMult: 1.4,  radius: 14, splash: 38, projectile: "flame",   color: "#fb923c", visual: { body: "infantry", weapon: "rifle",  scale: 1.05 } },
 { key: "h_medic",     name: "FIELD MED",   icon: "➕", tier: 1, cost: 60,  supply: 1, hp: 105, speed: 94,  range: 130, damage: 14, rate: 0.85, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal",    color: "#4ade80", supportHeal: true, visual: { body: "infantry", weapon: "medic", scale: 0.95 } },
 { key: "h_sniper",    name: "MARKSMAN",    icon: "🎯", tier: 2, cost: 80,  supply: 1, hp: 85,  speed: 88,  range: 255, damage: 52, rate: 1.75, armorClass: "light", bonusVs: "light", bonusMult: 1.6,  radius: 13, splash: 0,  projectile: "rail",    color: "#a5b4fc", visual: { body: "infantry", weapon: "sniper", scale: 0.96 } },
 { key: "h_hellhound", name: "HELLHOUND",   icon: "🏎️", tier: 1, cost: 75,  supply: 2, hp: 175, speed: 138, range: 115, damage: 22, rate: 0.85, armorClass: "heavy", bonusVs: "light", bonusMult: 1.5,  radius: 16, splash: 30, projectile: "flame",   color: "#f97316", visual: { body: "heavy", scale: 0.82 } },
 { key: "h_goliath",   name: "GOLIATH",     icon: "🛡️", tier: 2, cost: 95,  supply: 2, hp: 270, speed: 66,  range: 185, damage: 38, rate: 1.35, armorClass: "heavy", bonusVs: "light", bonusMult: 1.45, radius: 19, splash: 48, projectile: "shell",   color: "#818cf8", visual: { body: "heavy", scale: 1.0 } },
 { key: "h_artillery", name: "SIEGE TANK",  icon: "💥", tier: 2, cost: 120, supply: 2, hp: 220, speed: 50,  range: 295, damage: 64, rate: 2.15, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.4,  radius: 20, splash: 68, projectile: "shell",   color: "#facc15", visual: { body: "heavy", scale: 1.08 } },
 { key: "h_valkyrie",  name: "VALKYRIE",    icon: "✈️", tier: 2, cost: 105, supply: 2, hp: 165, speed: 128, range: 160, damage: 30, rate: 0.92, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.6,  radius: 16, splash: 0,  projectile: "laser",   color: "#c084fc", visual: { body: "air", scale: 0.96 } },
 { key: "h_gunship",   name: "BANSHEE",     icon: "🚁", tier: 3, cost: 135, supply: 3, hp: 230, speed: 108, range: 185, damage: 46, rate: 1.15, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.5,  radius: 18, splash: 45, projectile: "missile", color: "#38bdf8", visual: { body: "air", scale: 1.08 } },
 { key: "h_cruiser",   name: "DREADNOUGHT", icon: "🚀", tier: 3, cost: 190, supply: 4, hp: 520, speed: 58,  range: 215, damage: 72, rate: 1.30, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 24, splash: 55, projectile: "laser",   color: "#7dd3fc", visual: { body: "air", scale: 1.32 } }
 ]
    },
 bugs: {
   id: "bugs",
 name: "BUGS",
 boomColor: "#a3e635",
 units: [
   { key: "b_skitter",   name: "SKITTERLING", icon: "🦂", tier: 1, cost: 30,  supply: 1, hp: 75,  speed: 142, range: 36,  damage: 15, rate: 0.58, armorClass: "light", bonusVs: "light", bonusMult: 1.35, radius: 12, splash: 0,  projectile: "acid", color: "#a3e635", visual: { body: "infantry", scale: 0.88 } },
 { key: "b_spitter",   name: "VENOM SPIT",  icon: "🧪", tier: 1, cost: 45,  supply: 1, hp: 90,  speed: 100, range: 150, damage: 17, rate: 0.78, armorClass: "light", bonusVs: "air",   bonusMult: 1.55, radius: 13, splash: 0,  projectile: "acid", color: "#4ade80", visual: { body: "infantry", scale: 0.96 } },
 { key: "b_symbiote",  name: "BROOD NURSE", icon: "🌿", tier: 1, cost: 55,  supply: 1, hp: 100, speed: 100, range: 135, damage: 15, rate: 0.80, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal", color: "#86efac", supportHeal: true, visual: { body: "infantry", scale: 0.94 } },
 { key: "b_lurker",    name: "SPINEFIEND",  icon: "🌵", tier: 2, cost: 85,  supply: 2, hp: 165, speed: 85,  range: 205, damage: 38, rate: 1.35, armorClass: "light", bonusVs: "light", bonusMult: 1.65, radius: 15, splash: 56, projectile: "acid", color: "#bef264", visual: { body: "infantry", scale: 1.12 } },
 { key: "b_charger",   name: "RAM BEETLE",  icon: "🪲", tier: 1, cost: 75,  supply: 2, hp: 225, speed: 122, range: 44,  damage: 32, rate: 0.88, armorClass: "heavy", bonusVs: "light", bonusMult: 1.5,  radius: 17, splash: 34, projectile: "acid", color: "#34d399", visual: { body: "heavy", scale: 0.88 } },
 { key: "b_ravager",   name: "BILE MORTAR", icon: "🦠", tier: 2, cost: 100, supply: 2, hp: 260, speed: 70,  range: 225, damage: 46, rate: 1.45, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.5,  radius: 19, splash: 58, projectile: "acid", color: "#a3e635", visual: { body: "heavy", scale: 1.02 } },
 { key: "b_behemoth",  name: "GORGON",      icon: "🦖", tier: 3, cost: 165, supply: 3, hp: 460, speed: 62,  range: 65,  damage: 68, rate: 1.25, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.6,  radius: 23, splash: 64, projectile: "acid", color: "#10b981", visual: { body: "heavy", scale: 1.24 } },
 { key: "b_wasp",      name: "SHRIEKER",    icon: "🦟", tier: 2, cost: 90,  supply: 2, hp: 145, speed: 140, range: 145, damage: 27, rate: 0.78, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.6,  radius: 15, splash: 0,  projectile: "acid", color: "#a3e635", visual: { body: "air", scale: 0.92 } },
 { key: "b_broodlord", name: "HIVE WYRM",   icon: "🐉", tier: 2, cost: 125, supply: 3, hp: 245, speed: 100, range: 195, damage: 44, rate: 1.15, armorClass: "air",   bonusVs: "light", bonusMult: 1.55, radius: 18, splash: 48, projectile: "acid", color: "#4ade80", visual: { body: "air", scale: 1.10 } },
 { key: "b_leviathan", name: "LEVIATHAN",   icon: "🦑", tier: 3, cost: 195, supply: 4, hp: 560, speed: 54,  range: 210, damage: 74, rate: 1.30, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 25, splash: 60, projectile: "acid", color: "#bef264", visual: { body: "air", scale: 1.35 } }
 ]
 },
 aliens: {
   id: "aliens",
 name: "ALIENS",
 boomColor: "#22d3ee",
 units: [
   { key: "a_zealot",    name: "BLADEGUARD",   icon: "⚔️", tier: 1, cost: 45,  supply: 1, hp: 135, speed: 116, range: 42,  damage: 22, rate: 0.75, armorClass: "light", bonusVs: "light", bonusMult: 1.4,  radius: 14, splash: 0,  projectile: "psi",   color: "#22d3ee", visual: { body: "infantry", weapon: "blade",  scale: 1.0 } },
 { key: "a_stalker",   name: "PHASE ARCHER", icon: "🏹", tier: 1, cost: 55,  supply: 1, hp: 105, speed: 102, range: 165, damage: 18, rate: 0.80, armorClass: "light", bonusVs: "air",   bonusMult: 1.55, radius: 13, splash: 0,  projectile: "laser", color: "#818cf8", visual: { body: "infantry", weapon: "rifle",  scale: 0.98 } },
 { key: "a_oracle",    name: "MENDER",       icon: "✨", tier: 1, cost: 65,  supply: 1, hp: 110, speed: 98,  range: 140, damage: 17, rate: 0.85, armorClass: "light", bonusVs: "none",  bonusMult: 1.0,  radius: 13, splash: 0,  projectile: "heal",  color: "#67e8f9", supportHeal: true, visual: { body: "infantry", weapon: "medic", scale: 0.96 } },
 { key: "a_templar",   name: "ARCHONITE",    icon: "🔮", tier: 2, cost: 90,  supply: 2, hp: 125, speed: 88,  range: 195, damage: 42, rate: 1.45, armorClass: "light", bonusVs: "light", bonusMult: 1.65, radius: 14, splash: 62, projectile: "psi",   color: "#e879f9", visual: { body: "infantry", weapon: "sniper", scale: 1.04 } },
 { key: "a_strider",   name: "GRAV-LANCER",  icon: "🛸", tier: 1, cost: 80,  supply: 2, hp: 195, speed: 126, range: 145, damage: 26, rate: 0.95, armorClass: "heavy", bonusVs: "light", bonusMult: 1.45, radius: 17, splash: 0,  projectile: "laser", color: "#38bdf8", visual: { body: "heavy", scale: 0.86 } },
 { key: "a_immortal",  name: "AEGIS MECH",   icon: "💠", tier: 2, cost: 105, supply: 2, hp: 310, speed: 68,  range: 175, damage: 44, rate: 1.30, armorClass: "heavy", bonusVs: "heavy", bonusMult: 1.65, radius: 19, splash: 0,  projectile: "rail",  color: "#fde047", visual: { body: "heavy", scale: 1.02 } },
 { key: "a_colossus",  name: "SOLAR PRISM",  icon: "☀️", tier: 3, cost: 155, supply: 3, hp: 340, speed: 60,  range: 245, damage: 56, rate: 1.55, armorClass: "heavy", bonusVs: "light", bonusMult: 1.75, radius: 21, splash: 72, projectile: "laser", color: "#facc15", visual: { body: "heavy", scale: 1.18 } },
 { key: "a_phoenix",   name: "STARWING",     icon: "🦅", tier: 2, cost: 100, supply: 2, hp: 160, speed: 142, range: 155, damage: 28, rate: 0.82, armorClass: "air",   bonusVs: "air",   bonusMult: 1.55, radius: 16, splash: 0,  projectile: "laser", color: "#22d3ee", visual: { body: "air", scale: 0.94 } },
 { key: "a_voidray",   name: "VOID BEAM",    icon: "⚡", tier: 2, cost: 130, supply: 3, hp: 235, speed: 106, range: 195, damage: 48, rate: 1.10, armorClass: "air",   bonusVs: "heavy", bonusMult: 1.65, radius: 18, splash: 0,  projectile: "rail",  color: "#c084fc", visual: { body: "air", scale: 1.08 } },
 { key: "a_carrier",   name: "SOVEREIGN",    icon: "👑", tier: 3, cost: 200, supply: 4, hp: 540, speed: 56,  range: 225, damage: 76, rate: 1.25, armorClass: "air",   bonusVs: "none",  bonusMult: 1.0,  radius: 24, splash: 58, projectile: "psi",   color: "#fde047", visual: { body: "air", scale: 1.34 } }
 ]
 }
  };

  for (const raceKey of Object.keys(RACES)) {
    for (const u of RACES[raceKey].units) {
      SpriteEngine.ensureUnitSprites(u.key, raceKey, "player", u.visual);
      SpriteEngine.ensureUnitSprites(u.key, raceKey, "enemy", u.visual);
    }
  }

  const WORLD_W = 2200;
  const WORLD_H = 1200;
  const CENTER_X = WORLD_W / 2;
  const BASE_RADIUS = 58;
  const SILO_RADIUS = 28;
  const WAVE_INTERVAL = 15.0;

  const DIFFICULTY_CFG = {
    easy:   { aiIncomeMult: 0.8,  think: 3.0, smart: 0.2, maxGas: 1, buys: 1, boomAt: 700 },
    normal: { aiIncomeMult: 1.1,  think: 1.5, smart: 0.7, maxGas: 3, buys: 2, boomAt: 500 },
    hard:   { aiIncomeMult: 1.5,  think: 0.5, smart: 1.0, maxGas: 4, buys: 6, boomAt: 420 }
  };

  function generateRoomCode() {
    return "WS-" + String(Math.floor(1000 + Math.random() * 9000));
  }

  const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("wavestrike_1v1_lobby") : null;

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
      // Frame a wide horizontal slice of the battlefield so it reads like a landscape lane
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
    state.toastTimer = 2.0;
  }

  function spawnFloatingText(x, y, text, color = "#7dd3fc") {
    state.floatingTexts.push({ x, y, text, color, life: 1.25, maxLife: 1.25 });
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
 name: state.lobby.p2Connected ? "PLAYER 2" : "WAITING FOR PLAYER 2...",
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
      ui.btnStart.textContent = state.paused && !state.gameOver ? "RESUME BATTLE" : "LAUNCH BATTLE";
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
 siloHp: 850,
 siloMaxHp: 850,
 siloAlive: true,
 hp: 2600,
 maxHp: 2600,
 crystals: 220,
 baseIncome: 14,
 gasCount: 0,
 maxGas: 4,
 gasCost: 120,
 gasPauseTimer: 0,
 tech: 1,
 maxTech: 3,
 techCost: 150,
 boomCharges: 1,
 boomUsed: false,
 waveStack: [],
 aiTimer: 1.2
    };
  }

  function getGasRefineryPosition(faction, index) {
    const isPlayer = faction.team === "player";
    const angle = isPlayer
    ? Math.PI * 0.72 + index * 0.42
    : Math.PI * 0.28 - index * 0.42;
    const dist = BASE_RADIUS + 46;
    return {
      x: faction.baseX + Math.cos(angle) * dist,
 y: faction.baseY + Math.sin(angle) * dist
    };
  }

  function getGasBonusIncome(f) {
    return f.gasCount * 4;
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
    const centerBonus = hasCenterlineControl(f.team) ? 3 : 0;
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
      const btn = document.createElement("button");
      btn.className = "build-card";
      btn.dataset.unitKey = def.key;
      btn.title = `[${keyNum}] Add ${def.name} to Round Wave Stack (T${def.tier})`;
      btn.innerHTML = `
      <span class="card-key">${keyNum}</span>
      <span class="card-tier">T${def.tier}</span>
      <span class="card-icon">${def.icon}</span>
      <span class="card-name">${def.name}</span>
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
    state.time = 0;
    state.waveNumber = 1;
    state.waveTimer = WAVE_INTERVAL;
    state.shake = 0;
    state.gameOver = false;
    state.paused = false;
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
    const techMult = 1 + (faction.tech - 1) * 0.15;
    const ySpread = (Math.random() - 0.5) * 130;
    const dir = faction.team === "player" ? 1 : -1;
    const spawnX = customX !== null ? customX : faction.baseX + dir * 76 + (Math.random() - 0.5) * 24;
    const spawnY = customY !== null ? customY : faction.baseY + ySpread;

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
 hasTurret: def.visual.body === "heavy",
 x: spawnX,
 y: spawnY,
 vx: 0,
 vy: 0,
 angle: dir === 1 ? 0 : Math.PI,
 turretAngle: dir === 1 ? 0 : Math.PI,
 cooldown: Math.random() * 0.25,
 hitFlash: 0,
 recoil: 0,
 animTime: Math.random() * 10
    };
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
    state.waveNumber += 1;
    state.waveTimer = WAVE_INTERVAL;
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
    faction.gasCost = Math.round(faction.gasCost * 1.45);
    faction.gasPauseTimer = 2.5 + faction.gasCount * 1.0;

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
    faction.techCost = Math.round(faction.techCost * 1.65);
    for (const u of state.units) {
      if (u.team === faction.team) {
        u.maxHp = Math.round(u.maxHp * 1.15);
        u.hp = Math.min(u.maxHp, u.hp + 45);
        u.damage = Math.round(u.damage * 1.15);
      }
    }
    if (faction.team === "player") {
      showToast(`Tech Tier ${faction.tech} Unlocked! +15% Power`);
      spawnBurst(faction.baseX, faction.baseY, "#facc15", 22);
    }
    return true;
  }

  function triggerBoom(faction) {
    if (!faction || state.gameOver || faction.boomCharges <= 0) {
      if (faction && faction.team === "player") showToast("BOOM Already Used!");
      return false;
    }

    faction.boomCharges -= 1;
    faction.boomUsed = true;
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
        spawnBurst(u.x, u.y, "#38bdf8", 16);
      } else if (nearCenter) {
        damageUnit(u, Math.round(u.maxHp * 0.75));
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

  function damageUnit(unit, amount) {
    unit.hp -= amount;
    unit.hitFlash = 0.12;
    if (unit.hp <= 0) {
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

      const attacker = faction.team === "player" ? state.enemy : state.player;
      attacker.crystals += 180;
      const heavyUnit = attacker.race.units.find((u) => u.armorClass === "heavy") || attacker.race.units[0];
      spawnUnitFromKey(attacker, heavyUnit.key, attacker.baseX + (attacker.team === "player" ? 90 : -90), attacker.baseY - 40);
      spawnUnitFromKey(attacker, heavyUnit.key, attacker.baseX + (attacker.team === "player" ? 90 : -90), attacker.baseY + 40);

      spawnFloatingText(faction.siloX, faction.siloY - 35, "SILO DOWN +180 & REINFORCEMENTS", "#4ade80");
      if (attacker.team === "player") showToast("Enemy Silo Destroyed! +180 Minerals!");
    }
  }

  function damageBase(faction, amount) {
    faction.hp = Math.max(0, faction.hp - amount);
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
    ui.modalTitle.textContent = playerWon ? "VICTORY" : "DEFEAT";
    ui.modalDesc.textContent = playerWon
    ? `The ${RACES[state.enemyRace].name} Core has fallen! Your ${RACES[state.playerRace].name} forces rule the sector.`
    : `Your Core was overrun by the ${RACES[state.enemyRace].name}. Regroup and strike back!`;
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
    // What the player has on the field plus what they have queued
    const threat = field.map((u) => def(foe, u.type)).concat(foe.waveStack.map((k) => def(foe, k))).filter(Boolean);
    const own = ai.waveStack.map((k) => def(ai, k)).filter(Boolean);
    const value = (list) => list.reduce((s, d) => s + d.cost, 0);

    const invaders = field.filter((u) => u.x > CENTER_X);
    const invValue = value(invaders.map((u) => def(foe, u.type)).filter(Boolean));
    const atCore = invaders.some((u) => u.x > ai.baseX - 450);
    if (ai.boomCharges > 0 && ((invValue >= cfg.boomAt && atCore) || invValue >= cfg.boomAt * 2)) {
      triggerBoom(ai);
    }

    const pressured = atCore || value(own) < value(foe.waveStack.map((k) => def(foe, k))) * (0.6 + cfg.smart * 0.5);

    if (!pressured) {
      if (ai.gasCount < cfg.maxGas && ai.crystals >= ai.gasCost) {
        buildGasRefinery(ai);
        return;
      }
      const wantTech = ai.tech < ai.maxTech && state.waveNumber >= ai.tech * (cfg.smart === 1 ? 3 : 5);
      if (wantTech) {
        if (ai.crystals >= ai.techCost) upgradeTech(ai);
        return; // save up for it
      }
    }

    const total = threat.reduce((s, d) => s + d.hp, 0) || 1;
    const share = (armor) => threat.reduce((s, d) => s + (d.armorClass === armor ? d.hp : 0), 0) / total;
    const score = (u) => {
      if (u.supportHeal) {
        return own.length >= 6 && own.filter((d) => d.supportHeal).length < own.length / 6 ? 99 : 0;
      }
      const counter = 1 + share(u.bonusVs) * (u.bonusMult - 1) * 2.5;
      const splash = 1 + (u.splash / 100) * Math.min(1, threat.length / 8);
      return (Math.sqrt((u.damage / u.rate) * u.hp) * counter * splash * (1 + u.range / 500)) / u.cost;
    };

    for (let i = 0; i < cfg.buys; i++) {
      const unlocked = ai.race.units.filter((u) => u.tier <= ai.tech);
      // Smarter AI picks the best counter; weaker AI mostly picks at random
      const ranked = unlocked.map((u) => ({ u, s: score(u) * (0.85 + Math.random() * 0.3) }))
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
    // In portrait mode, anchor vertical centering to the main battlefield lane
    const focusY = state.isPortrait ? WORLD_H * 0.48 : WORLD_H * 0.5;
    const targetY = focusY - viewH / 2;

    state.camera.x += (targetX - state.camera.x) * Math.min(1, dt * 3.5);
    state.camera.y += (targetY - state.camera.y) * Math.min(1, dt * 3.5);
    clampCamera();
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
    state.player.crystals += pIncome * dt;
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

      const enemyFaction = u.team === "player" ? state.enemy : state.player;

      let target = null;
      let targetStructure = null;

      if (u.supportHeal) {
        let lowestRatio = 0.95;
        for (const ally of state.units) {
          if (ally.team !== u.team || ally.id === u.id || ally.hp <= 0) continue;
          const ratio = ally.hp / ally.maxHp;
          const d = Math.hypot(ally.x - u.x, ally.y - u.y);
          if (d <= u.range + 160 && ratio < lowestRatio) {
            lowestRatio = ratio;
            target = ally;
          }
        }
      } else {
        let bestDist = Infinity;
        const aggroRange = u.range + 220;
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
      }

      let destX = u.x;
      let destY = u.y;
      let shouldMove = false;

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
          if (u.supportHeal) healAlly(u, target);
          else fireAtUnit(u, target);
        }
      } else if (targetStructure) {
        const sx = targetStructure === "silo" ? enemyFaction.siloX : enemyFaction.baseX;
        const sy = targetStructure === "silo" ? enemyFaction.siloY : enemyFaction.baseY;
        const sr = targetStructure === "silo" ? SILO_RADIUS : BASE_RADIUS;
        const d = Math.hypot(sx - u.x, sy - u.y);
        const desiredAngle = Math.atan2(sy - u.y, sx - u.x);
        if (u.hasTurret) u.turretAngle = desiredAngle;
        else u.angle = desiredAngle;

        if (d > u.range + sr - 10) {
          destX = sx;
          destY = sy;
          shouldMove = true;
        } else if (u.cooldown <= 0) {
          fireAtStructure(u, enemyFaction, targetStructure, sx, sy);
        }
      } else {
        destX = enemyFaction.siloAlive ? enemyFaction.siloX : enemyFaction.baseX;
        destY = enemyFaction.baseY + (((u.id % 5) - 2) * 28);
        if (Math.hypot(destX - u.x, destY - u.y) > 40) {
          shouldMove = true;
        }
      }

      let sepX = 0;
      let sepY = 0;
      for (const other of state.units) {
        if (other.id === u.id || other.hp <= 0) continue;
        const dx = u.x - other.x;
        const dy = u.y - other.y;
        const dist = Math.hypot(dx, dy);
        const minDist = u.radius + other.radius + 4;
        if (dist > 0 && dist < minDist) {
          const push = (minDist - dist) / minDist;
          sepX += (dx / dist) * push * 95;
          sepY += (dy / dist) * push * 95;
        }
      }

      let moveVx = sepX;
      let moveVy = sepY;
      if (shouldMove) {
        const a = Math.atan2(destY - u.y, destX - u.x);
        moveVx += Math.cos(a) * u.speed;
        moveVy += Math.sin(a) * u.speed;
        u.angle = a;
        if (!target && !targetStructure && u.hasTurret) {
          u.turretAngle = a;
        }
      }

      u.vx = moveVx;
      u.vy = moveVy;
      u.x = Math.max(50, Math.min(WORLD_W - 50, u.x + moveVx * dt));
      u.y = Math.max(50, Math.min(WORLD_H - 50, u.y + moveVy * dt));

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
    ally.hp = Math.min(ally.maxHp, ally.hp + healer.damage);
    spawnProjectile(healer.x, healer.y, ally.x, ally.y, healer.color, 0, "heal");
    spawnBurst(ally.x, ally.y, "#4ade80", 4);
  }

  function fireAtUnit(attacker, target) {
    attacker.cooldown = attacker.rate;
    attacker.recoil = 4.5;
    let dmg = attacker.damage;
    if (attacker.bonusVs === target.armorClass) {
      dmg = Math.round(dmg * attacker.bonusMult);
    }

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
          damageUnit(other, Math.round(dmg * (d < 14 ? 1 : 0.6)));
        }
      }
    } else {
      damageUnit(target, dmg);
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
    ctx.font = "800 11px sans-serif";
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

    ctx.font = "900 13px sans-serif";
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
      ctx.font = "800 10px sans-serif";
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
    ctx.font = "800 11px sans-serif";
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
      if (def) parts.push(`${def.icon} ${def.name} ×${count}`);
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
      ui.incomeRate.textContent = `+${rate}/s`;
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

    if (p.boomCharges > 0) {
      ui.boomCharges.textContent = "1";
      ui.btnBoom.disabled = false;
    } else {
      ui.boomCharges.textContent = "0";
      ui.btnBoom.disabled = true;
    }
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
  window.addEventListener("resize", resize);
  resize();
  generateTerrainCraters();
  syncLobbyUI();
  requestAnimationFrame(loop);
})();
