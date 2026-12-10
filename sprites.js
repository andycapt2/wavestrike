/**
 * STARLITE // High-Detail Procedural Sprite & Animation Engine (v2 Theme)
 * Pre-renders multi-frame offscreen sprite sheets for Humans, Bugs, and Aliens
 * (10 unique units per race = 30 units), Command Cores, Drones, and Crystals.
 */

const SpriteEngine = (() => {
  const cache = {};

  function createCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function drawArmoredPlate(ctx, cx, cy, r, baseDark, baseMid, baseLight, rimColor) {
    const grad = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
    grad.addColorStop(0, baseLight);
    grad.addColorStop(0.55, baseMid);
    grad.addColorStop(1, baseDark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  const FACTION_PALETTE = {
    humans: {
      player: { primary: "#0284c7", light: "#7dd3fc", dark: "#0c4a6e", glow: "#38bdf8", trim: "#94a3b8" },
      enemy:  { primary: "#e11d48", light: "#fda4af", dark: "#881337", glow: "#facc15", trim: "#cbd5e1" }
    },
    bugs: {
      player: { primary: "#059669", light: "#6ee7b7", dark: "#064e3b", glow: "#a3e635", trim: "#38bdf8" },
      enemy:  { primary: "#d97706", light: "#fcd34d", dark: "#78350f", glow: "#fb7185", trim: "#f87171" }
    },
    aliens: {
      player: { primary: "#6366f1", light: "#c7d2fe", dark: "#1e1b4b", glow: "#22d3ee", trim: "#fde047" },
      enemy:  { primary: "#c026d3", light: "#f5d0fe", dark: "#4a044e", glow: "#fb7185", trim: "#fcd34d" }
    }
  };

  function buildInfantrySheet(pal, opts) {
    const scale = opts.scale || 1;
    const frameW = Math.round(58 * scale);
    const frameH = Math.round(58 * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    const strides = [
      { l: 0, r: 0, arm: 0 },
      { l: 4.5, r: -4.5, arm: -1.5 },
      { l: 0, r: 0, arm: 0 },
      { l: -4.5, r: 4.5, arm: 1.5 }
    ];

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const pose = strides[f];

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(-1, 3, 12, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (opts.style === "bugs") {
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2.6;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(2, s * 5);
          ctx.lineTo(8 + pose.l * s * 0.4, s * 13);
          ctx.moveTo(-4, s * 6);
          ctx.lineTo(-9 - pose.l * s * 0.4, s * 13);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -5, 0, 8.5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, 4, 0, 6.8, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.moveTo(9, -4);
        ctx.lineTo(17 + pose.arm, -1.5);
        ctx.lineTo(10, -1);
        ctx.moveTo(9, 4);
        ctx.lineTo(17 + pose.arm, 1.5);
        ctx.lineTo(10, 1);
        ctx.fill();
      } else {
        ctx.fillStyle = "#1e293b";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(-5 + pose.l, -8.5, 9, 5, 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-5 + pose.r, 3.5, 9, 5, 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = opts.style === "aliens" ? pal.trim : "#334155";
        ctx.beginPath();
        ctx.roundRect(-12, -7, 6, 14, 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.glow;
        ctx.fillRect(-13, -4, 2, 8);

        drawArmoredPlate(ctx, -1, -8.5, 5.8, pal.dark, pal.primary, pal.light, "#0f172a");
        drawArmoredPlate(ctx, -1, 8.5, 5.8, pal.dark, pal.primary, pal.light, "#0f172a");
        drawArmoredPlate(ctx, 0, 0, 8.5, pal.dark, pal.primary, pal.light, "#0f172a");

        ctx.save();
        ctx.translate(2 + pose.arm, 4.5);
        if (opts.weapon === "blade") {
          ctx.fillStyle = pal.glow;
          ctx.beginPath();
          ctx.moveTo(4, -2);
          ctx.lineTo(19, 0);
          ctx.lineTo(4, 2);
          ctx.closePath();
          ctx.fill();
        } else if (opts.weapon === "sniper" || opts.weapon === "launcher") {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(-5, -2.5, 22, 5);
          ctx.fillStyle = pal.glow;
          ctx.fillRect(6, -1.2, 11, 2.4);
        } else if (opts.weapon === "medic") {
          ctx.fillStyle = "#e2e8f0";
          ctx.fillRect(-3, -2, 13, 4);
          ctx.fillStyle = "#4ade80";
          ctx.fillRect(3, -1, 7, 2);
        } else {
          ctx.fillStyle = "#1e293b";
          ctx.fillRect(-4, -2.2, 16, 4.4);
          ctx.fillStyle = pal.glow;
          ctx.fillRect(4, -1, 8, 1.8);
        }
        ctx.restore();

        drawArmoredPlate(ctx, 1.5, 0, 6.2, "#1e293b", opts.style === "aliens" ? pal.trim : "#475569", "#cbd5e1", "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.ellipse(5.2, 0, 2.4, 4.2, 0, -Math.PI * 0.45, Math.PI * 0.45);
        ctx.fill();
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildHeavyHullSheet(pal, opts) {
    const scale = opts.scale || 1;
    const frameW = Math.round(78 * scale);
    const frameH = Math.round(78 * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const phase = (f / frames) * 6;
      const legSwing = Math.sin((f / frames) * Math.PI * 2) * 3.5;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.beginPath();
      ctx.roundRect(-22, -20, 44, 42, 10);
      ctx.fill();

      if (opts.style === "bugs") {
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 4;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(6, s * 10);
          ctx.lineTo(18 + legSwing * s, s * 22);
          ctx.moveTo(-6, s * 11);
          ctx.lineTo(-14 - legSwing * s, s * 22);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -2, 0, 19, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(-6, -7, 3, 0, Math.PI * 2);
        ctx.arc(-6, 7, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (opts.style === "aliens") {
        for (const s of [-1, 1]) {
          ctx.fillStyle = pal.dark;
          ctx.strokeStyle = pal.trim;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(0, s * 15, 20, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = pal.glow;
          ctx.fillRect(-10 + phase, s * 14, 6, 2);
        }
        const grad = ctx.createLinearGradient(-20, -14, 22, 14);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.5, pal.primary);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(4, -14);
        ctx.lineTo(-20, -10);
        ctx.lineTo(-15, 0);
        ctx.lineTo(-20, 10);
        ctx.lineTo(4, 14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        for (const side of [-1, 1]) {
          const ty = side * 14;
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#090d16";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-21, ty - 5.5, 42, 11, 3);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#475569";
          for (let tx = -18 + phase; tx < 19; tx += 6) {
            ctx.fillRect(tx, ty - 4.5, 2.5, 9);
          }
        }
        const hullGrad = ctx.createLinearGradient(-18, -14, 18, 14);
        hullGrad.addColorStop(0, pal.light);
        hullGrad.addColorStop(0.45, pal.primary);
        hullGrad.addColorStop(1, pal.dark);
        ctx.fillStyle = hullGrad;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-18, -12);
        ctx.lineTo(14, -12);
        ctx.lineTo(20, -6);
        ctx.lineTo(20, 6);
        ctx.lineTo(14, 12);
        ctx.lineTo(-18, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildHeavyTurret(pal, opts) {
    const scale = opts.scale || 1;
    const size = Math.round(78 * scale);
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);
    ctx.scale(scale, scale);

    if (opts.style === "bugs") {
      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.moveTo(8, -6);
      ctx.lineTo(28, 0);
      ctx.lineTo(8, 6);
      ctx.closePath();
      ctx.fill();
      drawArmoredPlate(ctx, 2, 0, 10, pal.dark, pal.primary, pal.light, "#090d16");
    } else if (opts.style === "aliens") {
      ctx.fillStyle = pal.glow;
      ctx.fillRect(8, -3, 22, 6);
      drawArmoredPlate(ctx, 0, 0, 11, pal.dark, pal.primary, pal.light, pal.trim);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#090d16";
      ctx.lineWidth = 1.5;
      ctx.fillRect(6, -7.5, 22, 4.5);
      ctx.strokeRect(6, -7.5, 22, 4.5);
      ctx.fillRect(6, 3, 22, 4.5);
      ctx.strokeRect(6, 3, 22, 4.5);

      const grad = ctx.createRadialGradient(-3, -3, 2, 0, 0, 14);
      grad.addColorStop(0, pal.light);
      grad.addColorStop(0.55, pal.primary);
      grad.addColorStop(1, pal.dark);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(-12, -11, 22, 22, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(4, 0, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  function buildAirSheet(pal, opts) {
    const scale = opts.scale || 1;
    const frameW = Math.round(74 * scale);
    const frameH = Math.round(74 * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    const flames = [10, 16, 12, 18];

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const flame = flames[f];
      const wingFlap = Math.sin((f / frames) * Math.PI * 2) * 3;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (opts.style === "bugs") {
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.quadraticCurveTo(2, -14, -14, -24 + wingFlap);
        ctx.lineTo(-9, -6);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-9, 6);
        ctx.lineTo(-14, 24 - wingFlap);
        ctx.quadraticCurveTo(2, 14, 20, 0);
        ctx.fill();
        ctx.stroke();

        drawArmoredPlate(ctx, 2, 0, 8, pal.dark, pal.light, pal.glow, "#090d16");
      } else if (opts.style === "aliens") {
        const grad = ctx.createLinearGradient(-16, -24, 22, 24);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.5, pal.primary);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(24, 0);
        ctx.lineTo(-12, -23);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-6, 6);
        ctx.lineTo(-12, 23);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(3, 0, 5 + (f % 2), 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (const side of [-1, 1]) {
          const ny = side * 9;
          const fGrad = ctx.createLinearGradient(-12, ny, -12 - flame, ny);
          fGrad.addColorStop(0, "#ffffff");
          fGrad.addColorStop(0.35, pal.glow);
          fGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
          ctx.fillStyle = fGrad;
          ctx.beginPath();
          ctx.moveTo(-12, ny - 3);
          ctx.lineTo(-12 - flame, ny);
          ctx.lineTo(-12, ny + 3);
          ctx.closePath();
          ctx.fill();
        }

        const wingGrad = ctx.createLinearGradient(-15, -24, 15, 24);
        wingGrad.addColorStop(0, pal.light);
        wingGrad.addColorStop(0.5, pal.primary);
        wingGrad.addColorStop(1, pal.dark);
        ctx.fillStyle = wingGrad;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;

        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(4, -7);
        ctx.lineTo(-12, -24);
        ctx.lineTo(-18, -20);
        ctx.lineTo(-11, -7);
        ctx.lineTo(-15, 0);
        ctx.lineTo(-11, 7);
        ctx.lineTo(-18, 20);
        ctx.lineTo(-12, 24);
        ctx.lineTo(4, 7);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.ellipse(7, 0, 6.5, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildDroneSheet(team) {
    const isPlayer = team === "player";
    const glow = isPlayer ? "#38bdf8" : "#fb7185";
    const frameW = 28;
    const frameH = 28;
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      ctx.save();
      ctx.translate(ox, oy);

      ctx.fillStyle = glow;
      ctx.globalAlpha = 0.45 + (f % 2) * 0.3;
      ctx.beginPath();
      ctx.arc(-6, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#cbd5e1";
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(7, 0);
      ctx.lineTo(-4, -5);
      ctx.lineTo(-2, 0);
      ctx.lineTo(-4, 5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(1, 0, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildCommandCore(team) {
    const isPlayer = team === "player";
    const primary = isPlayer ? "#0284c7" : "#e11d48";
    const glow = isPlayer ? "#38bdf8" : "#fb7185";
    const dark = isPlayer ? "#0c4a6e" : "#4c0519";

    const size = 160;
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);

    ctx.fillStyle = "rgba(2, 6, 23, 0.75)";
    ctx.beginPath();
    ctx.arc(0, 0, 62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const r = 56;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
      ctx.fillStyle = dark;
      ctx.strokeStyle = primary;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(26, -10, 26, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = glow;
      ctx.fillRect(32, -3, 14, 6);
      ctx.restore();
    }

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = glow;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    return c;
  }

  function buildCrystalCluster(team) {
    const isPlayer = team === "player";
    const c1 = isPlayer ? "#bae6fd" : "#fecdd3";
    const c2 = isPlayer ? "#38bdf8" : "#fb7185";
    const c3 = isPlayer ? "#0369a1" : "#9f1239";

    const size = 64;
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);

    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.beginPath();
    ctx.ellipse(0, 4, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    const shards = [
      { x: -8, y: 2, angle: -0.45, len: 18, w: 6 },
      { x: 9, y: 3, angle: 0.5, len: 17, w: 6 },
      { x: -2, y: -5, angle: -0.1, len: 22, w: 7 },
      { x: 4, y: 6, angle: 0.25, len: 15, w: 5 }
    ];

    for (const s of shards) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);

      ctx.fillStyle = c1;
      ctx.beginPath();
      ctx.moveTo(0, -s.len);
      ctx.lineTo(-s.w, 0);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = c2;
      ctx.beginPath();
      ctx.moveTo(0, -s.len);
      ctx.lineTo(s.w, 0);
      ctx.lineTo(0, 5);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = c3;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    return c;
  }

  function init() {
    for (const team of ["player", "enemy"]) {
      cache[`drone_${team}`] = buildDroneSheet(team);
      cache[`core_${team}`] = buildCommandCore(team);
      cache[`crystal_${team}`] = buildCrystalCluster(team);
    }
  }

  function ensureUnitSprites(key, race, team, visual) {
    const fullKey = `${key}_${team}`;
    if (cache[fullKey]) return;

    const pal = FACTION_PALETTE[race][team];
    const opts = { ...visual, style: race };

    if (visual.body === "heavy") {
      cache[fullKey] = buildHeavyHullSheet(pal, opts);
      cache[`${fullKey}_turret`] = buildHeavyTurret(pal, opts);
    } else if (visual.body === "air") {
      cache[fullKey] = buildAirSheet(pal, opts);
    } else {
      cache[fullKey] = buildInfantrySheet(pal, opts);
    }
  }

  function drawSheetFrame(ctx, sheetObj, frameIndex, x, y, angle, scale = 1) {
    if (!sheetObj) return;
    const f = Math.abs(Math.floor(frameIndex)) % sheetObj.frames;
    const sx = f * sheetObj.frameW;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if (scale !== 1) ctx.scale(scale, scale);
    ctx.drawImage(
      sheetObj.canvas,
      sx,
      0,
      sheetObj.frameW,
      sheetObj.frameH,
      -sheetObj.frameW / 2,
      -sheetObj.frameH / 2,
      sheetObj.frameW,
      sheetObj.frameH
    );
    ctx.restore();
  }

  function drawStatic(ctx, key, x, y, angle = 0) {
    const img = cache[key];
    if (!img) return;
    ctx.save();
    ctx.translate(x, y);
    if (angle !== 0) ctx.rotate(angle);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  }

  return {
    init,
    cache,
    ensureUnitSprites,
    drawSheetFrame,
    drawStatic
  };
})();
