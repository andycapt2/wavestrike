/**
 * WAVESTRIKE // High-Detail Procedural Sprite & Portrait Engine
 * Pre-renders multi-frame offscreen sprite sheets and unit card portraits
 * for Humans, Bugs, and Aliens (10 distinct units per race = 30 units).
 */

const SpriteEngine = (() => {
  const cache = {};
  const portraits = {};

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
      player: { primary: "#0284c7", light: "#7dd3fc", dark: "#0c4a6e", glow: "#38bdf8", trim: "#cbd5e1" },
      enemy:  { primary: "#e11d48", light: "#fda4af", dark: "#881337", glow: "#facc15", trim: "#e2e8f0" }
    },
    bugs: {
      player: { primary: "#059669", light: "#6ee7b7", dark: "#064e3b", glow: "#a3e635", trim: "#34d399" },
      enemy:  { primary: "#d97706", light: "#fcd34d", dark: "#78350f", glow: "#fb7185", trim: "#f59e0b" }
    },
    aliens: {
      player: { primary: "#4f46e5", light: "#c7d2fe", dark: "#1e1b4b", glow: "#22d3ee", trim: "#fde047" },
      enemy:  { primary: "#c026d3", light: "#f5d0fe", dark: "#4a044e", glow: "#38bdf8", trim: "#f472b6" }
    }
  };

  /* ==================== HUMAN UNITS (10 DISTINCT SILHOUETTES) ==================== */
  function buildHumanSheet(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const isHeavy = opts.body === "heavy";
    const isAir = opts.body === "air";
    const baseSize = isHeavy ? 84 : isAir ? 82 : 64;
    const frameW = Math.round(baseSize * scale);
    const frameH = Math.round(baseSize * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const stride = [0, 4.5, 0, -4.5][f];
      const phase = (f / frames) * 6;
      const flame = [10, 16, 12, 18][f];

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (!isAir) {
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.beginPath();
        ctx.ellipse(0, 3, isHeavy ? 22 : 12, isHeavy ? 18 : 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (v === 0) {
        // 0: RANGER — Agile cobalt/crimson rifleman
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(-5 + stride, -8, 8, 4.5);
        ctx.fillRect(-5 - stride, 3.5, 8, 4.5);
        drawArmoredPlate(ctx, -1, -8, 5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, -1, 8, 5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, 0, 0, 8, pal.dark, pal.primary, pal.light, "#090d16");
        // Rifle
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(1, 2.5, 18, 4);
        ctx.fillStyle = pal.glow;
        ctx.fillRect(8, 3.5, 9, 1.8);
        // Helmet
        drawArmoredPlate(ctx, 2, 0, 5.8, "#1e293b", "#475569", "#cbd5e1", "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.fillRect(5.5, -3, 2.2, 6);
      } else if (v === 1) {
        // 1: BREACHER — Heavy orange fuel tanks, wide blast shield & flamethrower
        ctx.fillStyle = "#ea580c";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-14, -9, 7, 7, 3);
        ctx.roundRect(-14, 2, 7, 7, 3);
        ctx.fill();
        ctx.stroke();
        drawArmoredPlate(ctx, -1, -9.5, 6.5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, -1, 9.5, 6.5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, 0, 0, 9.2, pal.dark, pal.primary, pal.light, "#090d16");
        // Heavy Flamethrower + Orange Nozzle
        ctx.fillStyle = "#1e293b";
        ctx.fillRect(2, 1.5, 16, 6);
        ctx.fillStyle = "#fb923c";
        ctx.beginPath();
        ctx.arc(19, 4.5, 3.8, 0, Math.PI * 2);
        ctx.fill();
        drawArmoredPlate(ctx, 2.5, 0, 6.4, "#1e293b", "#64748b", "#e2e8f0", "#090d16");
        ctx.fillStyle = "#fb923c";
        ctx.fillRect(6, -3.5, 2.4, 7);
      } else if (v === 2) {
        // 2: FIELD MED — White/emerald med-pack, healing cross & bio-beam emitter
        ctx.fillStyle = "#f8fafc";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(-13, -7.5, 7, 15, 2.5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(-11, -1.5, 3.5, 3);
        drawArmoredPlate(ctx, 0, 0, 8.2, "#065f46", "#10b981", "#a7f3d0", "#090d16");
        // Med Emitter
        ctx.fillStyle = "#e2e8f0";
        ctx.fillRect(2, 2.5, 14, 4.5);
        ctx.fillStyle = "#4ade80";
        ctx.fillRect(7, 3.5, 7, 2.5);
        drawArmoredPlate(ctx, 2, 0, 5.8, "#f8fafc", "#e2e8f0", "#ffffff", "#090d16");
        ctx.fillStyle = "#22c55e";
        ctx.fillRect(5, -3, 2.2, 6);
      } else if (v === 3) {
        // 3: MARKSMAN — Sleek recon cloak, hood & ultra-long rail sniper
        ctx.fillStyle = pal.dark;
        ctx.beginPath();
        ctx.moveTo(4, -8);
        ctx.lineTo(-16, -11 + stride * 0.3);
        ctx.lineTo(-13, 0);
        ctx.lineTo(-16, 11 - stride * 0.3);
        ctx.lineTo(4, 8);
        ctx.closePath();
        ctx.fill();
        drawArmoredPlate(ctx, 0, 0, 7.6, pal.dark, pal.primary, pal.light, "#090d16");
        // Long Rail Sniper
        ctx.fillStyle = "#0f172a";
        ctx.fillRect(-2, 2, 27, 3.6);
        ctx.fillStyle = "#a5b4fc";
        ctx.fillRect(10, 3, 14, 1.6);
        // Scope & Hood
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(4, 0.5, 6, 1.5);
        drawArmoredPlate(ctx, 2, 0, 5.5, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = "#a5b4fc";
        ctx.beginPath();
        ctx.arc(6.5, 0, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 4) {
        // 4: HELLHOUND — Fast 4-wheeled strike buggy with roll-cage
        for (const wx of [-12, 11]) {
          for (const wy of [-13, 13]) {
            ctx.fillStyle = "#0f172a";
            ctx.beginPath();
            ctx.roundRect(wx - 5, wy - 3.5, 10, 7, 2);
            ctx.fill();
          }
        }
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(21, 0);
        ctx.lineTo(6, -10);
        ctx.lineTo(-18, -9);
        ctx.lineTo(-18, 9);
        ctx.lineTo(6, 10);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#f97316";
        ctx.fillRect(-10, -4, 14, 8);
      } else if (v === 5) {
        // 5: GOLIATH — Heavy dual-tracked main battle tank
        for (const side of [-1, 1]) {
          const ty = side * 14.5;
          ctx.fillStyle = "#1e293b";
          ctx.strokeStyle = "#090d16";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(-22, ty - 5.5, 44, 11, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#64748b";
          for (let tx = -18 + phase; tx < 19; tx += 6) ctx.fillRect(tx, ty - 4.5, 2.5, 9);
        }
        const grad = ctx.createLinearGradient(-18, -14, 18, 14);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.5, pal.primary);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(-18, -12, 38, 24, 5);
        ctx.fill();
        ctx.stroke();
      } else if (v === 6) {
        // 6: SIEGE TANK — Wide artillery chassis with deployed stabilizer outriggers
        ctx.fillStyle = "#334155";
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.6;
        for (const sx of [-16, 14]) {
          for (const sy of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(sx, sy * 12);
            ctx.lineTo(sx + (sx < 0 ? -5 : 5), sy * 22);
            ctx.lineTo(sx + 4, sy * 22);
            ctx.lineTo(sx + 2, sy * 12);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        }
        ctx.fillStyle = pal.dark;
        ctx.beginPath();
        ctx.roundRect(-22, -14, 44, 28, 4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#facc15";
        ctx.fillRect(-16, -11, 8, 22);
      } else if (v === 7) {
        // 7: VALKYRIE — Swept-wing supersonic fighter jet
        for (const side of [-1, 1]) {
          const ny = side * 7;
          ctx.fillStyle = pal.glow;
          ctx.beginPath();
          ctx.moveTo(-14, ny - 2.5);
          ctx.lineTo(-14 - flame, ny);
          ctx.lineTo(-14, ny + 2.5);
          ctx.fill();
        }
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(25, 0);
        ctx.lineTo(2, -6);
        ctx.lineTo(-14, -24);
        ctx.lineTo(-19, -20);
        ctx.lineTo(-12, -5);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-12, 5);
        ctx.lineTo(-19, 20);
        ctx.lineTo(-14, 24);
        ctx.lineTo(2, 6);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fef08a";
        ctx.beginPath();
        ctx.ellipse(9, 0, 6.5, 2.8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 8) {
        // 8: BANSHEE — Twin-ducted rotor gunship with wingtip missile pods
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(6, -8);
        ctx.lineTo(-22, -4);
        ctx.lineTo(-25, -11);
        ctx.lineTo(-25, 11);
        ctx.lineTo(-22, 4);
        ctx.lineTo(6, 8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Twin rotor pods
        for (const side of [-1, 1]) {
          ctx.fillStyle = "#1e293b";
          ctx.beginPath();
          ctx.arc(0, side * 16, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = pal.glow;
          ctx.lineWidth = 2;
          const rot = (f * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(rot) * 7, side * 16 + Math.sin(rot) * 7);
          ctx.lineTo(-Math.cos(rot) * 7, side * 16 - Math.sin(rot) * 7);
          ctx.stroke();
          ctx.strokeStyle = "#090d16";
          ctx.lineWidth = 1.8;
        }
      } else {
        // 9: DREADNOUGHT — Massive hammerhead capital cruiser with 4 engines
        for (const ny of [-11, -4, 4, 11]) {
          ctx.fillStyle = pal.glow;
          ctx.beginPath();
          ctx.moveTo(-22, ny - 2);
          ctx.lineTo(-22 - flame, ny);
          ctx.lineTo(-22, ny + 2);
          ctx.fill();
        }
        const grad = ctx.createLinearGradient(-22, -22, 26, 22);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.5, pal.primary);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(26, -10);
        ctx.lineTo(26, 10);
        ctx.lineTo(14, 16);
        ctx.lineTo(8, 11);
        ctx.lineTo(-22, 18);
        ctx.lineTo(-22, -18);
        ctx.lineTo(8, -11);
        ctx.lineTo(14, -16);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.glow;
        ctx.fillRect(-4, -3, 18, 6);
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildHumanTurret(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const size = Math.round(84 * scale);
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);
    ctx.scale(scale, scale);

    ctx.fillStyle = "#1e293b";
    ctx.strokeStyle = "#090d16";
    ctx.lineWidth = 1.5;

    if (v === 4) {
      // Hellhound twin flame-nozzle turret
      ctx.fillStyle = "#f97316";
      ctx.fillRect(4, -5, 16, 3.5);
      ctx.fillRect(4, 1.5, 16, 3.5);
      drawArmoredPlate(ctx, 0, 0, 8, pal.dark, pal.primary, pal.light, "#090d16");
    } else if (v === 6) {
      // Siege Tank giant single shock cannon
      ctx.fillRect(6, -4.5, 30, 9);
      ctx.strokeRect(6, -4.5, 30, 9);
      ctx.fillStyle = "#facc15";
      ctx.fillRect(32, -5.5, 5, 11);
      drawArmoredPlate(ctx, -2, 0, 13, pal.dark, pal.primary, pal.light, "#090d16");
    } else {
      // Goliath twin autocannons
      ctx.fillRect(6, -7.5, 22, 4.5);
      ctx.strokeRect(6, -7.5, 22, 4.5);
      ctx.fillRect(6, 3, 22, 4.5);
      ctx.strokeRect(6, 3, 22, 4.5);
      drawArmoredPlate(ctx, 0, 0, 11.5, pal.dark, pal.primary, pal.light, "#090d16");
      ctx.fillStyle = pal.glow;
      ctx.beginPath();
      ctx.arc(4, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  /* ==================== BUG UNITS (10 DISTINCT SILHOUETTES) ==================== */
  function buildBugSheet(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const isHeavy = opts.body === "heavy";
    const isAir = opts.body === "air";
    const baseSize = isHeavy ? 84 : isAir ? 82 : 64;
    const frameW = Math.round(baseSize * scale);
    const frameH = Math.round(baseSize * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const stride = [0, 4.5, 0, -4.5][f];
      const wingFlap = Math.sin((f / frames) * Math.PI * 2) * 3.5;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (!isAir) {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.ellipse(0, 3, isHeavy ? 21 : 12, isHeavy ? 18 : 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (v === 0) {
        // 0: SKITTERLING — Fast 6-legged razor-claw swarmer
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2.4;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(3, s * 4); ctx.lineTo(9 + stride * s * 0.4, s * 13);
          ctx.moveTo(-1, s * 5); ctx.lineTo(-2 - stride * s * 0.4, s * 14);
          ctx.moveTo(-6, s * 4); ctx.lineTo(-12 + stride * s * 0.4, s * 12);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -6, 0, 7.5, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, 4, 0, 6.2, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.moveTo(8, -4); ctx.lineTo(19, -1.5); ctx.lineTo(9, -1);
        ctx.moveTo(8, 4); ctx.lineTo(19, 1.5); ctx.lineTo(9, 1);
        ctx.fill();
      } else if (v === 1) {
        // 1: VENOM SPIT — Glowing acid-filled abdomen & acid snout
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 2.6;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(2, s * 5); ctx.lineTo(8 + stride * s * 0.4, s * 13);
          ctx.moveTo(-5, s * 6); ctx.lineTo(-10 - stride * s * 0.4, s * 13);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -7, 0, 9.5, "#14532d", "#4ade80", "#bef264", "#090d16");
        drawArmoredPlate(ctx, 4, 0, 6.8, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = "#bef264";
        ctx.beginPath();
        ctx.arc(11, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 2) {
        // 2: BROOD NURSE — Pulsing emerald spore-cluster & healing tendrils
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 2;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(4, s * 5);
          ctx.quadraticCurveTo(12, s * 11, 16, s * 6 + wingFlap * 0.4);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -3, 0, 10, pal.dark, pal.primary, pal.light, "#090d16");
        for (const [sx, sy] of [[-6, -4], [-6, 4], [-1, 0]]) {
          ctx.fillStyle = "#86efac";
          ctx.beginPath();
          ctx.arc(sx, sy, 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (v === 3) {
        // 3: SPINEFIEND — Broad armored artillery lurker ringed with dorsal spines
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 2.4;
        for (let a = 0; a < 8; a++) {
          const ang = (a * Math.PI) / 4 + Math.PI / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(ang) * 9, Math.sin(ang) * 9);
          ctx.lineTo(Math.cos(ang) * 16, Math.sin(ang) * 16);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, 0, 0, 12, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(3, 0, 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 4) {
        // 4: RAM BEETLE — Heavy armored horn-prow charger
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 3.8;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(4, s * 10); ctx.lineTo(14 + stride * s * 0.5, s * 20);
          ctx.moveTo(-7, s * 10); ctx.lineTo(-14 - stride * s * 0.5, s * 20);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -2, 0, 16, pal.dark, pal.primary, pal.light, "#090d16");
        // Giant Horn
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.moveTo(10, -7);
        ctx.lineTo(25, 0);
        ctx.lineTo(10, 7);
        ctx.closePath();
        ctx.fill();
      } else if (v === 5) {
        // 5: BILE MORTAR — Twin glowing acid sacs on a wide bombardier shell
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 4;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(5, s * 11); ctx.lineTo(16 + stride * s * 0.4, s * 22);
          ctx.moveTo(-6, s * 11); ctx.lineTo(-15 - stride * s * 0.4, s * 22);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, 0, 0, 19, pal.dark, pal.primary, pal.light, "#090d16");
        for (const sy of [-8, 8]) {
          ctx.fillStyle = "#bef264";
          ctx.beginPath();
          ctx.arc(-8, sy, 5.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (v === 6) {
        // 6: GORGON — Colossal 6-limbed ultra-behemoth with triple scythe tusks
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = 5;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(8, s * 12); ctx.lineTo(22 + stride * s * 0.5, s * 26);
          ctx.moveTo(-2, s * 14); ctx.lineTo(-2 - stride * s * 0.5, s * 27);
          ctx.moveTo(-12, s * 12); ctx.lineTo(-22 + stride * s * 0.5, s * 25);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, -3, 0, 22, pal.dark, pal.primary, pal.light, "#090d16");
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.moveTo(12, -12); ctx.lineTo(29, -8); ctx.lineTo(15, -4);
        ctx.moveTo(14, -3); ctx.lineTo(31, 0); ctx.lineTo(14, 3);
        ctx.moveTo(12, 12); ctx.lineTo(29, 8); ctx.lineTo(15, 4);
        ctx.fill();
      } else if (v === 7) {
        // 7: SHRIEKER — Razor-winged bio-interceptor
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(22, 0);
        ctx.lineTo(-8, -23 + wingFlap);
        ctx.lineTo(-4, -5);
        ctx.lineTo(-16, 0);
        ctx.lineTo(-4, 5);
        ctx.lineTo(-8, 23 - wingFlap);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        drawArmoredPlate(ctx, 4, 0, 6.5, pal.dark, pal.light, pal.glow, "#090d16");
      } else if (v === 8) {
        // 8: HIVE WYRM — Serpentine winged broodlord flyer
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = "#090d16";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.quadraticCurveTo(4, -18, -14, -26 + wingFlap);
        ctx.lineTo(-8, -7);
        ctx.lineTo(-24, 0);
        ctx.lineTo(-8, 7);
        ctx.lineTo(-14, 26 - wingFlap);
        ctx.quadraticCurveTo(4, 18, 20, 0);
        ctx.fill();
        ctx.stroke();
        for (const bx of [-14, -6, 3]) {
          drawArmoredPlate(ctx, bx, 0, 5.5 + (bx + 15) * 0.15, pal.dark, pal.light, pal.glow, "#090d16");
        }
      } else {
        // 9: LEVIATHAN — Colossal tentacled sky-kraken
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 3;
        for (const ty of [-12, -5, 5, 12]) {
          ctx.beginPath();
          ctx.moveTo(-14, ty);
          ctx.quadraticCurveTo(-24, ty + wingFlap, -32, ty * 1.2);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, 2, 0, 22, pal.dark, pal.primary, pal.light, "#090d16");
        drawArmoredPlate(ctx, 12, 0, 12, pal.primary, pal.light, pal.glow, "#090d16");
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildBugTurret(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const size = Math.round(84 * scale);
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);
    ctx.scale(scale, scale);

    if (v === 5) {
      // Bile Mortar dorsal bio-cannon
      ctx.fillStyle = "#bef264";
      ctx.beginPath();
      ctx.moveTo(6, -6);
      ctx.lineTo(31, 0);
      ctx.lineTo(6, 6);
      ctx.closePath();
      ctx.fill();
      drawArmoredPlate(ctx, 2, 0, 10, pal.dark, pal.primary, pal.light, "#090d16");
    }
    return c;
  }

  /* ==================== ALIEN UNITS (10 DISTINCT SILHOUETTES) ==================== */
  function buildAlienSheet(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const isHeavy = opts.body === "heavy";
    const isAir = opts.body === "air";
    const baseSize = isHeavy ? 84 : isAir ? 82 : 64;
    const frameW = Math.round(baseSize * scale);
    const frameH = Math.round(baseSize * scale);
    const frames = 4;
    const sheet = createCanvas(frameW * frames, frameH);
    const ctx = sheet.getContext("2d");

    for (let f = 0; f < frames; f++) {
      const ox = f * frameW + frameW / 2;
      const oy = frameH / 2;
      const stride = [0, 4.5, 0, -4.5][f];
      const pulse = (f % 2) * 1.5;

      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(scale, scale);

      if (!isAir) {
        ctx.fillStyle = "rgba(0,0,0,0.4)";
        ctx.beginPath();
        ctx.ellipse(0, 3, isHeavy ? 21 : 12, isHeavy ? 18 : 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      if (v === 0) {
        // 0: BLADEGUARD — Dual psi-blade melee templar
        drawArmoredPlate(ctx, -1, -9, 6, pal.dark, pal.primary, pal.light, pal.trim);
        drawArmoredPlate(ctx, -1, 9, 6, pal.dark, pal.primary, pal.light, pal.trim);
        drawArmoredPlate(ctx, 0, 0, 8.5, pal.dark, pal.primary, pal.light, pal.trim);
        ctx.fillStyle = pal.glow;
        for (const sy of [-9, 9]) {
          ctx.beginPath();
          ctx.moveTo(4, sy - 2.2);
          ctx.lineTo(22 + stride * 0.4, sy);
          ctx.lineTo(4, sy + 2.2);
          ctx.closePath();
          ctx.fill();
        }
        drawArmoredPlate(ctx, 2, 0, 5.5, pal.dark, pal.trim, "#ffffff", "#090d16");
      } else if (v === 1) {
        // 1: PHASE ARCHER — Twin swept energy bow-fins
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(4, -14);
        ctx.quadraticCurveTo(18, 0, 4, 14);
        ctx.stroke();
        drawArmoredPlate(ctx, -1, 0, 8, pal.dark, pal.primary, pal.light, pal.trim);
        drawArmoredPlate(ctx, 2, 0, 5.2, pal.dark, pal.trim, "#ffffff", "#090d16");
      } else if (v === 2) {
        // 2: MENDER — Golden halo ring & crystal healing orb
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(-2, 0, 13, 0, Math.PI * 2);
        ctx.stroke();
        drawArmoredPlate(ctx, 0, 0, 8, pal.dark, pal.primary, pal.light, pal.trim);
        ctx.fillStyle = "#67e8f9";
        ctx.beginPath();
        ctx.arc(14, 0, 4 + pulse * 0.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 3) {
        // 3: ARCHONITE — Floating lightning mantle & twin energy spheres
        ctx.strokeStyle = "#e879f9";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 13 + pulse, 0, Math.PI * 2);
        ctx.stroke();
        drawArmoredPlate(ctx, 0, 0, 8.5, "#4a044e", "#c026d3", "#f5d0fe", pal.trim);
        for (const sy of [-10, 10]) {
          ctx.fillStyle = "#e879f9";
          ctx.beginPath();
          ctx.arc(8, sy, 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (v === 4) {
        // 4: GRAV-LANCER — Sleek golden-trimmed hover-skiff
        const grad = ctx.createLinearGradient(-20, -14, 24, 14);
        grad.addColorStop(0, pal.light);
        grad.addColorStop(0.5, pal.primary);
        grad.addColorStop(1, pal.dark);
        ctx.fillStyle = grad;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(25, 0);
        ctx.lineTo(2, -15);
        ctx.lineTo(-18, -9);
        ctx.lineTo(-13, 0);
        ctx.lineTo(-18, 9);
        ctx.lineTo(2, 15);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(4, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 5) {
        // 5: AEGIS MECH — Quad-leg heavy walker with golden barrier ring
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 3.5;
        for (const sx of [-10, 10]) {
          for (const sy of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(sx, sy * 9);
            ctx.lineTo(sx + stride * sy * 0.4, sy * 20);
            ctx.stroke();
          }
        }
        drawArmoredPlate(ctx, 0, 0, 15, pal.dark, pal.primary, pal.light, pal.trim);
        ctx.strokeStyle = pal.glow;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 18, -0.8, 0.8);
        ctx.stroke();
      } else if (v === 6) {
        // 6: SOLAR PRISM — Tall tri-strut colossus walker with glowing solar core
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3 + stride * 0.04;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
          ctx.stroke();
        }
        drawArmoredPlate(ctx, 0, 0, 13, pal.dark, pal.primary, pal.light, pal.trim);
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, 0, 6 + pulse * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 7) {
        // 7: STARWING — Forward-swept crescent starfighter
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(22, -12);
        ctx.lineTo(8, -5);
        ctx.lineTo(14, 0);
        ctx.lineTo(8, 5);
        ctx.lineTo(22, 12);
        ctx.lineTo(-14, 21);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-14, -21);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = pal.glow;
        ctx.beginPath();
        ctx.arc(2, 0, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (v === 8) {
        // 8: VOID BEAM — Twin-pronged prismatic beam frigate
        ctx.fillStyle = pal.primary;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(26, -7);
        ctx.lineTo(6, -3);
        ctx.lineTo(26, 7);
        ctx.lineTo(-14, 20);
        ctx.lineTo(-18, 0);
        ctx.lineTo(-14, -20);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#c084fc";
        ctx.beginPath();
        ctx.arc(14, 0, 4 + pulse * 0.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // 9: SOVEREIGN — Golden-haloed circular capital flagship
        drawArmoredPlate(ctx, 0, 0, 23, pal.dark, pal.primary, pal.light, pal.trim);
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 2.4;
        ctx.setLineDash([10, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#fde047";
        ctx.beginPath();
        ctx.arc(0, 0, 7 + pulse * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
    return { canvas: sheet, frameW, frameH, frames };
  }

  function buildAlienTurret(pal, opts) {
    const v = opts.variant || 0;
    const scale = opts.scale || 1;
    const size = Math.round(84 * scale);
    const c = createCanvas(size, size);
    const ctx = c.getContext("2d");
    ctx.translate(size / 2, size / 2);
    ctx.scale(scale, scale);

    if (v === 5) {
      // Aegis Mech twin phase-disruptor turret
      ctx.fillStyle = pal.glow;
      ctx.fillRect(6, -6, 20, 3.5);
      ctx.fillRect(6, 2.5, 20, 3.5);
      drawArmoredPlate(ctx, 0, 0, 9.5, pal.dark, pal.primary, pal.light, pal.trim);
    } else if (v === 6) {
      // Solar Prism thermal lance array
      ctx.fillStyle = "#fde047";
      ctx.fillRect(6, -3, 26, 6);
      drawArmoredPlate(ctx, 0, 0, 9, pal.dark, pal.primary, pal.light, pal.trim);
    }
    return c;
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

  function init() {
    for (const team of ["player", "enemy"]) {
      cache[`core_${team}`] = buildCommandCore(team);
    }
  }

  function buildPortraitDataUrl(key) {
    if (portraits[key]) return portraits[key];
    const sheet = cache[`${key}_player`];
    const turret = cache[`${key}_player_turret`];
    if (!sheet) return "";

    const pCanvas = createCanvas(44, 44);
    const pCtx = pCanvas.getContext("2d");
    pCtx.translate(22, 22);
    pCtx.rotate(-Math.PI / 6);
    const fit = Math.min(36 / sheet.frameW, 36 / sheet.frameH);
    pCtx.scale(fit, fit);
    pCtx.drawImage(
      sheet.canvas,
      0, 0, sheet.frameW, sheet.frameH,
      -sheet.frameW / 2, -sheet.frameH / 2, sheet.frameW, sheet.frameH
    );
    if (turret) {
      pCtx.drawImage(turret, -turret.width / 2, -turret.height / 2);
    }
    portraits[key] = pCanvas.toDataURL();
    return portraits[key];
  }

  function ensureUnitSprites(key, race, team, visual) {
    const fullKey = `${key}_${team}`;
    if (cache[fullKey]) return;

    const pal = FACTION_PALETTE[race][team];
    const opts = { ...visual, style: race };

    if (race === "humans") {
      cache[fullKey] = buildHumanSheet(pal, opts);
      if (visual.hasTurret) cache[`${fullKey}_turret`] = buildHumanTurret(pal, opts);
    } else if (race === "bugs") {
      cache[fullKey] = buildBugSheet(pal, opts);
      if (visual.hasTurret) cache[`${fullKey}_turret`] = buildBugTurret(pal, opts);
    } else {
      cache[fullKey] = buildAlienSheet(pal, opts);
      if (visual.hasTurret) cache[`${fullKey}_turret`] = buildAlienTurret(pal, opts);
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
      sx, 0, sheetObj.frameW, sheetObj.frameH,
      -sheetObj.frameW / 2, -sheetObj.frameH / 2, sheetObj.frameW, sheetObj.frameH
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
    buildPortraitDataUrl,
    drawSheetFrame,
    drawStatic
  };
})();