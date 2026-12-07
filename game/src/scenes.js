// scenes.js — the three rooms of Halloway House, painted in layers on
// the canvas: sky and glass first, then furniture, then the objects the
// cursor answers to, then light. Each room keeps one clear focal point
// so a screenshot reads as a painted scene, never a diagram: the glowing
// moonvine in the conservatory, Ada's drawer in the shed, the brass
// vault door in the seed vault.

export const STAGE_W = 1280;
export const STAGE_H = 560;
export const FLOOR_Y = 452; // the line every character stands on

// ---------- shared painting tools ----------

function washSky(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function layFloorboards(ctx, y, boardColor, seamColor) {
  ctx.fillStyle = boardColor;
  ctx.fillRect(0, y, STAGE_W, STAGE_H - y);
  ctx.strokeStyle = seamColor;
  ctx.lineWidth = 2;
  for (let x = -40; x < STAGE_W + 40; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, STAGE_H);
    ctx.lineTo(x + 130, y);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,235,190,0.07)";
  ctx.fillRect(0, y, STAGE_W, 5);
}

function clayPot(ctx, x, y, w, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y);
  ctx.lineTo(x + w / 2, y);
  ctx.lineTo(x + w / 2 - 9, y + 34);
  ctx.lineTo(x - w / 2 + 9, y + 34);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(0,0,0,0.22)";
  ctx.fillRect(x - w / 2, y, w, 7);
}

function leafyPlant(ctx, x, y, scale, hue, t, sway) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const lean = Math.sin(t * 0.9 + x * 0.05) * sway;
  ctx.strokeStyle = `hsl(${hue}, 32%, 26%)`;
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(i * 12 + lean, -46, i * 22 + lean * 2, -84 - Math.abs(i) * -6);
    ctx.stroke();
    ctx.fillStyle = `hsl(${hue + i * 6}, 42%, ${34 + (i + 2) * 4}%)`;
    ctx.beginPath();
    ctx.ellipse(i * 22 + lean * 2, -88, 17, 8, i * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A four-point glint that breathes on things the cursor can use, so one
// frame shows which objects in the painted room answer back. Found
// hotspots glint softer; the hunt is over for them.
function answerGlint(ctx, x, y, t, seed, strength) {
  const pulse = 0.7 + Math.sin(t * 2.4 + seed * 1.9) * 0.3;
  const r = (8 + pulse * 4) * strength;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.8 + seed) * 0.3);
  ctx.fillStyle = `rgba(255,232,160,${0.65 + pulse * 0.3})`;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(1.8, -1.8, r, 0);
  ctx.quadraticCurveTo(1.8, 1.8, 0, r);
  ctx.quadraticCurveTo(-1.8, 1.8, -r, 0);
  ctx.quadraticCurveTo(-1.8, -1.8, 0, -r);
  ctx.fill();
  ctx.fillStyle = "rgba(255,250,225,0.95)";
  ctx.beginPath();
  ctx.arc(0, 0, 1.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function driftingDust(ctx, t) {
  ctx.fillStyle = "rgba(255,240,200,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = ((i * 211 + Math.sin(t * 0.4 + i) * 18 + STAGE_W) % STAGE_W);
    const y = 60 + ((i * 67 + t * 6) % 330);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function woodenDoor(ctx, x, label, labelY) {
  ctx.fillStyle = "#4a3421";
  ctx.fillRect(x, 318, 78, 134);
  ctx.fillStyle = "#5d422a";
  ctx.fillRect(x + 8, 326, 62, 118);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(x + 62, 388, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(label, x + 39, labelY);
}

// ---------- the conservatory ----------

function rainStreaksOnGlass(ctx, t) {
  ctx.strokeStyle = "rgba(190,220,255,0.20)";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 46; i++) {
    const x = ((i * 173 + 41) % STAGE_W);
    const speed = 60 + (i % 5) * 22;
    const y = ((t * speed + i * 97) % 380);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 16);
    ctx.stroke();
  }
}

function glasshouseSkeleton(ctx) {
  ctx.strokeStyle = "rgba(24,40,32,0.9)";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(60, 430);
  ctx.lineTo(60, 130);
  ctx.quadraticCurveTo(640, -60, 1220, 130);
  ctx.lineTo(1220, 430);
  ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 1; i <= 5; i++) {
    const x = 60 + i * 193;
    ctx.beginPath();
    ctx.moveTo(x, 430);
    ctx.lineTo(x, 96 + Math.abs(i - 3) * 22);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(60, 300);
  ctx.lineTo(1220, 300);
  ctx.stroke();
}

function moonlitSky(ctx) {
  washSky(ctx, "#2c4a5e", "#46685a", "#22352a");
  const halo = ctx.createRadialGradient(1080, 86, 6, 1080, 86, 90);
  halo.addColorStop(0, "rgba(240,246,220,0.95)");
  halo.addColorStop(0.25, "rgba(220,232,200,0.35)");
  halo.addColorStop(1, "rgba(220,232,200,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(960, 0, 240, 200);
  ctx.fillStyle = "#eef3d8";
  ctx.beginPath();
  ctx.arc(1080, 86, 26, 0, Math.PI * 2);
  ctx.fill();
  // the dark hill the glasshouse stands against
  ctx.fillStyle = "#33543a";
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.quadraticCurveTo(320, 392, 640, 436);
  ctx.quadraticCurveTo(980, 472, 1280, 420);
  ctx.lineTo(1280, 452);
  ctx.closePath();
  ctx.fill();
}

function conservatoryFloor(ctx, t) {
  layFloorboards(ctx, FLOOR_Y, "#3d2f22", "#2c2117");

  // stepping stones worn by forty years of Maren's rounds
  ctx.fillStyle = "rgba(214,200,170,0.16)";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(180 + i * 150, 492 + (i % 2) * 22, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Maren's woven runner, its pattern faded where her rounds wore it
  ctx.fillStyle = "#5d3b2e";
  ctx.beginPath();
  ctx.moveTo(430, 560);
  ctx.lineTo(520, 458);
  ctx.lineTo(760, 458);
  ctx.lineTo(860, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(217,164,65,0.5)";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(452, 560);
  ctx.lineTo(534, 462);
  ctx.moveTo(838, 560);
  ctx.lineTo(746, 462);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,220,192,0.28)";
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const ry = 478 + i * 24;
    const spread = 96 + i * 16;
    ctx.beginPath();
    ctx.moveTo(640 - spread, ry);
    ctx.lineTo(640 + spread, ry);
    ctx.stroke();
  }
  // diamond motifs woven down the runner's centre
  ctx.strokeStyle = "rgba(217,164,65,0.45)";
  ctx.lineWidth = 1.8;
  for (let i = 0; i < 3; i++) {
    const dy = 488 + i * 26;
    const dw = 16 + i * 5;
    ctx.beginPath();
    ctx.moveTo(640, dy - 9);
    ctx.lineTo(640 + dw, dy);
    ctx.lineTo(640, dy + 9);
    ctx.lineTo(640 - dw, dy);
    ctx.closePath();
    ctx.stroke();
  }

  // rainwater puddles holding the lantern light on the boards
  for (let i = 0; i < 3; i++) {
    const px = 250 + i * 330;
    const shimmer = 0.14 + Math.sin(t * 2 + i * 2.1) * 0.05;
    ctx.fillStyle = `rgba(190,220,255,${shimmer})`;
    ctx.beginPath();
    ctx.ellipse(px, 528 - i * 8, 58 - i * 8, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(255,214,140,${shimmer + 0.08})`;
    ctx.beginPath();
    ctx.ellipse(px - 14, 527 - i * 8, 20, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sleepingCat(ctx, t) {
  // the house cat, asleep on the warm boards by the moonvine pot
  const catX = 1092;
  const breathe = Math.sin(t * 1.6) * 1.1;
  ctx.fillStyle = "#57493d";
  ctx.beginPath();
  ctx.ellipse(catX, 538, 36, 12 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catX + 31, 531, 11, 0, Math.PI * 2);
  ctx.fill();
  for (const ear of [[23, 31], [34, 41]]) {
    ctx.beginPath();
    ctx.moveTo(catX + ear[0], 524);
    ctx.lineTo(catX + ear[0] + 2, 514);
    ctx.lineTo(catX + ear[1], 522);
    ctx.closePath();
    ctx.fill();
  }
  // lantern rim-light along the cat's back so the silhouette reads
  ctx.strokeStyle = "rgba(244,201,93,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(catX, 537, 35, 11 + breathe, 0, Math.PI * 1.05, Math.PI * 1.75);
  ctx.stroke();
  ctx.strokeStyle = "#57493d";
  ctx.lineWidth = 5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(catX - 32, 542);
  ctx.quadraticCurveTo(catX - 48, 534, catX - 44, 524 + Math.sin(t * 1.6) * 2);
  ctx.stroke();
  ctx.strokeStyle = "rgba(232,220,192,0.5)";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(catX + 26, 535);
  ctx.lineTo(catX + 33, 535);
  ctx.stroke();
}

function lanternString(ctx, t) {
  // a string of small brass lanterns slung under the glass arch
  ctx.strokeStyle = "rgba(20,30,24,0.8)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(90, 170);
  ctx.quadraticCurveTo(640, 260, 1190, 170);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const lx = 140 + i * 125;
    const ly = 186 + Math.sin((i / 8) * Math.PI) * 44;
    const flicker = 0.8 + Math.sin(t * 3 + i * 1.7) * 0.2;
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 30);
    glow.addColorStop(0, `rgba(255,214,140,${0.75 * flicker})`);
    glow.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lx, ly, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f4c95d";
    ctx.beginPath();
    ctx.arc(lx, ly, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#8a6420";
    ctx.lineWidth = 1.6;
    ctx.strokeRect(lx - 6, ly - 8, 12, 15);
  }
}

function moonvineInBloom(ctx, t, bloomed) {
  const x = 985;
  const y = 452;
  clayPot(ctx, x, y - 6, 120, "#7a4a2e");
  // the climbing stem
  ctx.strokeStyle = "#33543a";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x, y - 8);
  ctx.bezierCurveTo(x - 34, y - 120, x + 40, y - 190, x - 6, y - 268);
  ctx.stroke();
  for (let i = 0; i < 9; i++) {
    const lx = x + Math.sin(i * 1.7) * 44;
    const ly = y - 40 - i * 27;
    ctx.fillStyle = `hsl(${128 + i * 4}, 40%, ${30 + i * 2}%)`;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 20, 9, i * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // five flowers; lit like small lamps once the bell has rung over rain
  const pulse = bloomed ? 0.75 + Math.sin(t * 2.2) * 0.25 : 0.25;
  for (let i = 0; i < 5; i++) {
    const fx = x + Math.sin(i * 2.3 + 1) * 38;
    const fy = y - 250 - i * 12;
    if (bloomed) {
      const glow = ctx.createRadialGradient(fx, fy, 2, fx, fy, 34);
      glow.addColorStop(0, `rgba(255,244,190,${0.85 * pulse})`);
      glow.addColorStop(1, "rgba(255,244,190,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(fx, fy, 34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = bloomed ? "#fff3c4" : "#b9c4a8";
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8, 7, 4, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.arc(fx, fy, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  // the brass key's glint in the pot, once the flowers have opened
  if (bloomed) {
    ctx.fillStyle = "#f4c95d";
    ctx.beginPath();
    ctx.arc(x - 18, y - 26, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f4c95d";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(x - 18, y - 26, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function conservatoryProps(ctx, t, state) {
  // deep foliage silhouettes pressed against the glass
  ctx.fillStyle = "rgba(18,34,26,0.55)";
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.ellipse(90 + i * 210, 400, 74, 52, 0, Math.PI, 0);
    ctx.fill();
  }

  leafyPlant(ctx, 170, 452, 1.15, 125, t, 3);
  clayPot(ctx, 170, 446, 84, "#6e4230");
  leafyPlant(ctx, 330, 452, 0.9, 105, t, 2.4);
  clayPot(ctx, 330, 446, 68, "#7a4a2e");
  leafyPlant(ctx, 700, 452, 1.0, 140, t, 3.4);
  clayPot(ctx, 700, 446, 76, "#64402c");

  // rain barrel (hotspot)
  ctx.fillStyle = "#4a5d68";
  ctx.fillRect(468, 372, 74, 80);
  ctx.fillStyle = "#617888";
  ctx.fillRect(468, 372, 74, 10);
  ctx.strokeStyle = "#33414a";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(468, 398);
  ctx.lineTo(542, 398);
  ctx.moveTo(468, 426);
  ctx.lineTo(542, 426);
  ctx.stroke();
  ctx.fillStyle = "rgba(170,205,230,0.75)";
  ctx.beginPath();
  ctx.ellipse(505, 374, 30, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // garden bell on its post (hotspot); swings briefly after a ring
  ctx.strokeStyle = "#2c2117";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(604, 452);
  ctx.lineTo(604, 300);
  ctx.lineTo(656, 300);
  ctx.stroke();
  const sinceRing = state.flags.bellRungAt ? t - state.flags.bellRungAt : 99;
  const swing = sinceRing < 1.6 ? Math.sin(sinceRing * 14) * 0.35 : 0;
  ctx.save();
  ctx.translate(644, 300);
  ctx.rotate(swing);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.moveTo(-13, 26);
  ctx.quadraticCurveTo(-12, 2, 0, 0);
  ctx.quadraticCurveTo(12, 2, 13, 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-15, 26, 30, 5);
  ctx.restore();

  // watering can (hotspot)
  ctx.fillStyle = "#7d8b96";
  ctx.fillRect(786, 412, 44, 34);
  ctx.strokeStyle = "#7d8b96";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(830, 420);
  ctx.lineTo(858, 402);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(808, 412, 13, Math.PI, 0);
  ctx.stroke();

  // stacked seed trays waiting for spring, left of the barrel
  for (let i = 0; i < 3; i++) {
    const ty = 438 - i * 13;
    ctx.fillStyle = i % 2 ? "#6e4a2e" : "#7d5636";
    ctx.fillRect(356 + (i % 2) * 5, ty, 84, 11);
    ctx.fillStyle = "#3d5a34";
    for (let s = 0; s < 5; s++) {
      ctx.beginPath();
      ctx.ellipse(368 + s * 16 + (i % 2) * 5, ty - 2, 4.6, 2.6, s * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  moonvineInBloom(ctx, t, state.flags.moonvineBloomed);

  const found = state.hotspotsFound || new Set();
  answerGlint(ctx, 644, 314, t, 1, found.has("garden-bell") ? 0.55 : 1);
  answerGlint(ctx, 512, 382, t, 2, found.has("rain-barrel") ? 0.55 : 1);
  answerGlint(ctx, 812, 408, t, 3, found.has("watering-can") ? 0.55 : 1);
  answerGlint(ctx, 128, 388, t, 4, 0.8);
  if (state.flags.moonvineBloomed) answerGlint(ctx, 967, 426, t, 5, 1.1);
}

export function drawConservatory(ctx, t, state) {
  moonlitSky(ctx);
  glasshouseSkeleton(ctx);
  rainStreaksOnGlass(ctx, t);
  conservatoryFloor(ctx, t);
  sleepingCat(ctx, t);
  lanternString(ctx, t);
  conservatoryProps(ctx, t, state);
  woodenDoor(ctx, 66, "POTTING SHED", 308);
  driftingDust(ctx, t);
}

// ---------- the potting shed ----------

function shedWalls(ctx) {
  washSky(ctx, "#3a3226", "#4d4230", "#2e2619");
  ctx.fillStyle = "#5a4a33";
  ctx.fillRect(0, 0, STAGE_W, 452);
  ctx.strokeStyle = "rgba(30,22,12,0.55)";
  ctx.lineWidth = 3;
  for (let x = 0; x < STAGE_W; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 452);
    ctx.stroke();
  }
  layFloorboards(ctx, FLOOR_Y, "#43331f", "#31251a");
}

function shedShelves(ctx) {
  ctx.fillStyle = "#3c2d1a";
  ctx.fillRect(90, 150, 420, 14);
  ctx.fillRect(90, 262, 420, 14);
  const jarColors = ["#8a9a5b", "#b07d4f", "#7d8b96", "#a4553f", "#6e7f5a", "#c2a15c"];
  for (let i = 0; i < 6; i++) {
    const jx = 116 + i * 66;
    ctx.fillStyle = jarColors[i];
    ctx.fillRect(jx, 106, 34, 44);
    ctx.fillStyle = "rgba(255,255,255,0.20)";
    ctx.fillRect(jx + 5, 110, 7, 34);
    ctx.fillStyle = "#2c2117";
    ctx.fillRect(jx + 3, 100, 28, 7);
  }
  for (let i = 0; i < 4; i++) {
    const tx = 130 + i * 96;
    ctx.strokeStyle = "#8a6a42";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(tx, 262);
    ctx.lineTo(tx + 8, 214);
    ctx.stroke();
    ctx.fillStyle = "#9aa5ad";
    ctx.beginPath();
    ctx.moveTo(tx + 2, 214);
    ctx.lineTo(tx + 16, 214);
    ctx.lineTo(tx + 9, 196);
    ctx.closePath();
    ctx.fill();
  }
}

function shedWindowLight(ctx) {
  // late light through the shed's one high window, dust turning in it
  const shaft = ctx.createLinearGradient(980, 60, 760, 452);
  shaft.addColorStop(0, "rgba(255,220,150,0.20)");
  shaft.addColorStop(1, "rgba(255,220,150,0)");
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(960, 40);
  ctx.lineTo(1050, 40);
  ctx.lineTo(880, 452);
  ctx.lineTo(720, 452);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3c2d1a";
  ctx.fillRect(952, 32, 106, 84);
  ctx.fillStyle = "#cfe0d8";
  ctx.fillRect(960, 40, 90, 68);
  ctx.strokeStyle = "#3c2d1a";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1005, 40);
  ctx.lineTo(1005, 108);
  ctx.moveTo(960, 74);
  ctx.lineTo(1050, 74);
  ctx.stroke();
}

function workbenchDrawer(ctx, state) {
  ctx.fillStyle = "#4a3820";
  ctx.fillRect(560, 330, 320, 22);
  ctx.fillRect(576, 352, 20, 100);
  ctx.fillRect(844, 352, 20, 100);
  ctx.fillStyle = state.flags.drawerOpen ? "#6b5233" : "#5d4527";
  ctx.fillRect(636, 356, 168, 52);
  ctx.strokeStyle = "#2c2117";
  ctx.lineWidth = 3;
  ctx.strokeRect(636, 356, 168, 52);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(720, 382, 6, 0, Math.PI * 2);
  ctx.fill();
  if (state.flags.drawerOpen) {
    ctx.fillStyle = "#c8b280";
    ctx.fillRect(660, 344, 52, 14);
    ctx.fillStyle = "#8a9a5b";
    ctx.fillRect(730, 340, 26, 18);
  }
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("ADA'S DRAWER", 720, 322);
}

function boilerAndValve(ctx, t, state) {
  ctx.fillStyle = "#4c4c52";
  ctx.beginPath();
  ctx.ellipse(1062, 356, 92, 96, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#5d5d66";
  ctx.beginPath();
  ctx.ellipse(1034, 322, 42, 34, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#33333a";
  ctx.fillRect(1038, 226, 48, 44);

  // the rusty valve wheel; oiled, it turns redder and willing
  ctx.strokeStyle = state.flags.valveOiled ? "#c9552e" : "#8a5a3a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(1062, 356, 26, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + (state.flags.valveTurned ? t * 2 : 0.4);
    ctx.beginPath();
    ctx.moveTo(1062, 356);
    ctx.lineTo(1062 + Math.cos(a) * 26, 356 + Math.sin(a) * 26);
    ctx.stroke();
  }
  if (state.flags.valveTurned) {
    ctx.fillStyle = "rgba(235,240,240,0.5)";
    for (let i = 0; i < 8; i++) {
      const sx = 1062 + Math.sin(t * 2 + i * 1.3) * 26;
      const sy = 250 - ((t * 46 + i * 24) % 130);
      ctx.beginPath();
      ctx.arc(sx, sy, 10 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("BOILER", 1062, 478);
}

export function drawShed(ctx, t, state) {
  shedWalls(ctx);
  shedShelves(ctx);
  workbenchDrawer(ctx, state);
  shedWindowLight(ctx);

  const found = state.hotspotsFound || new Set();
  answerGlint(ctx, 720, 382, t, 11, found.has("drawer") ? 0.55 : 1);
  answerGlint(ctx, 1088, 332, t, 12, found.has("valve") ? 0.55 : 1);

  boilerAndValve(ctx, t, state);

  woodenDoor(ctx, 1150, "CONSERVATORY", 308);

  // the seed-vault door, heavier and darker than the wooden ones
  ctx.fillStyle = "#33302a";
  ctx.fillRect(300, 300, 92, 152);
  ctx.fillStyle = "#454138";
  ctx.fillRect(308, 308, 76, 136);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(372, 380, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("SEED VAULT", 346, 290);

  driftingDust(ctx, t);
}

// ---------- the seed vault ----------

function vaultStonework(ctx) {
  washSky(ctx, "#26262e", "#33323c", "#1d1d24");
  ctx.fillStyle = "#3a382f";
  ctx.fillRect(0, 0, STAGE_W, 452);
  ctx.strokeStyle = "rgba(12,12,16,0.6)";
  ctx.lineWidth = 3;
  for (let y = 60; y < 452; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(STAGE_W, y);
    ctx.stroke();
  }
  layFloorboards(ctx, FLOOR_Y, "#2e2a24", "#211e19");

  // a hanging work lamp warms the stone around the vault
  const lamp = ctx.createRadialGradient(640, 120, 8, 640, 120, 340);
  lamp.addColorStop(0, "rgba(255,206,120,0.34)");
  lamp.addColorStop(1, "rgba(255,206,120,0)");
  ctx.fillStyle = lamp;
  ctx.fillRect(300, 0, 680, 452);
  ctx.strokeStyle = "#17141c";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 0);
  ctx.lineTo(640, 96);
  ctx.stroke();
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.moveTo(618, 122);
  ctx.quadraticCurveTo(640, 92, 662, 122);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#ffe9b0";
  ctx.beginPath();
  ctx.arc(640, 124, 7, 0, Math.PI * 2);
  ctx.fill();
}

function sundialPedestal(ctx) {
  ctx.fillStyle = "#6a6558";
  ctx.fillRect(238, 372, 26, 80);
  ctx.fillStyle = "#7d7767";
  ctx.beginPath();
  ctx.ellipse(251, 372, 62, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#4a463c";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const a = -2.4 + i * 0.4;
    ctx.beginPath();
    ctx.moveTo(251, 372);
    ctx.lineTo(251 + Math.cos(a) * 52, 372 + Math.sin(a) * 11);
    ctx.stroke();
  }
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.moveTo(251, 372);
  ctx.lineTo(272, 344);
  ctx.lineTo(258, 372);
  ctx.closePath();
  ctx.fill();

  // a brass plaque screwed to the pedestal: the year, engraved where the
  // sun tells time — the story's answer, readable from the doorway
  ctx.fillStyle = "#8a6420";
  ctx.fillRect(205, 396, 92, 44);
  ctx.fillStyle = "#d9a441";
  ctx.fillRect(208, 399, 86, 38);
  ctx.fillStyle = "#2c2117";
  ctx.font = "bold 19px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("1911", 251, 420);
  ctx.font = "9px Georgia";
  ctx.fillText("ADA PLANTED HERE", 251, 433);
  ctx.fillStyle = "#5d4527";
  for (const sx of [212, 290]) {
    ctx.beginPath();
    ctx.arc(sx, 403, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function adaPortrait(ctx) {
  ctx.fillStyle = "#2c2117";
  ctx.fillRect(452, 96, 128, 164);
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 3;
  ctx.strokeRect(457, 101, 118, 154);
  ctx.fillStyle = "#5a4a63";
  ctx.fillRect(460, 104, 112, 148);
  // a painted curtain swagged behind her
  ctx.fillStyle = "#4a3a55";
  ctx.beginPath();
  ctx.moveTo(460, 104);
  ctx.quadraticCurveTo(516, 150, 572, 104);
  ctx.lineTo(572, 130);
  ctx.quadraticCurveTo(516, 168, 460, 130);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e6c9a8";
  ctx.beginPath();
  ctx.arc(516, 152, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2f4a";
  ctx.beginPath();
  ctx.arc(516, 140, 26, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(516, 122, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(488, 178, 56, 66);
  // her seed-keeper's necklace, a single ember-coloured bead
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(516, 176, 13, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ctx.fillStyle = "#c9552e";
  ctx.beginPath();
  ctx.arc(516, 189, 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#d9a441";
  ctx.font = "12px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("ADA HALLOWAY", 516, 278);
}

function seedShelves(ctx) {
  // labelled jars of every year Ada kept, lids catching the lamp
  const jarTones = ["#8a9a5b", "#b07d4f", "#a4553f"];
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = "#3c2d1a";
    ctx.fillRect(90, 140 + r * 74, 130, 10);
    for (let i = 0; i < 3; i++) {
      const jx = 100 + i * 42;
      const jy = 108 + r * 74;
      ctx.fillStyle = jarTones[(r + i) % 3];
      ctx.fillRect(jx, jy, 26, 32);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(jx + 4, jy + 3, 5, 26);
      ctx.fillStyle = "#2c2117";
      ctx.fillRect(jx + 2, jy - 5, 22, 6);
      ctx.fillStyle = "#e8dcc0";
      ctx.fillRect(jx + 5, jy + 12, 16, 10);
      ctx.fillStyle = "#4a3820";
      ctx.font = "7px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(String(1909 + r * 3 + i), jx + 13, jy + 20);
    }
  }
}

function vaultDoorWheel(ctx, t, state) {
  const vx = 830;

  // a worn runner leads the eye from the door to the vault
  ctx.fillStyle = "#4a3428";
  ctx.beginPath();
  ctx.moveTo(700, 560);
  ctx.lineTo(770, 458);
  ctx.lineTo(890, 458);
  ctx.lineTo(960, 560);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(217,164,65,0.4)";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(718, 560);
  ctx.lineTo(780, 462);
  ctx.moveTo(942, 560);
  ctx.lineTo(880, 462);
  ctx.stroke();

  // dressed stone arch around the round door
  ctx.strokeStyle = "#55534a";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(vx, 300, 168, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = "#4c4a42";
  ctx.fillRect(vx - 175, 300, 14, 152);
  ctx.fillRect(vx + 161, 300, 14, 152);
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.arc(vx, 126, 7, 0, Math.PI * 2);
  ctx.fill();

  const glow = ctx.createRadialGradient(vx, 300, 30, vx, 300, 280);
  glow.addColorStop(0, "rgba(244,201,93,0.30)");
  glow.addColorStop(1, "rgba(244,201,93,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(vx - 300, 20, 600, 500);

  ctx.fillStyle = "#23231f";
  ctx.beginPath();
  ctx.arc(vx, 300, 152, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(vx, 300, 146, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = "#8a6420";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(vx, 300, 122, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = "#d9a441";
    ctx.beginPath();
    ctx.arc(vx + Math.cos(a) * 134, 300 + Math.sin(a) * 134, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  // the hand-wheel: still when shut, turned a quarter once open
  const spin = state.flags.vaultOpen ? 1.2 : Math.sin(t * 0.6) * 0.04;
  ctx.save();
  ctx.translate(vx, 300);
  ctx.rotate(spin);
  ctx.strokeStyle = "#f4c95d";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 52, Math.sin(a) * 52);
    ctx.stroke();
  }
  ctx.restore();

  if (state.flags.vaultOpen) {
    ctx.fillStyle = "rgba(255,244,190,0.85)";
    ctx.beginPath();
    ctx.arc(vx, 300, 40, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#b9822e";
    ctx.beginPath();
    ctx.ellipse(vx, 306, 10, 14, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "15px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(state.flags.vaultOpen ? "THE EMBER SEED" : "THE SEED VAULT", vx, 486);
}

export function drawVault(ctx, t, state) {
  vaultStonework(ctx);
  sundialPedestal(ctx);
  adaPortrait(ctx);
  seedShelves(ctx);
  vaultDoorWheel(ctx, t, state);

  // glints: the sundial's gnomon, Ada's necklace, the vault wheel
  const found = state.hotspotsFound || new Set();
  answerGlint(ctx, 268, 352, t, 7, found.has("sundial") ? 0.6 : 1.1);
  answerGlint(ctx, 516, 189, t, 8, 0.8);
  answerGlint(ctx, 870, 262, t, 9, found.has("vault-door") ? 0.6 : 1);

  woodenDoor(ctx, 66, "POTTING SHED", 308);
  driftingDust(ctx, t);
}

// ---------- room switch ----------

const ROOM_PAINTERS = {
  conservatory: drawConservatory,
  shed: drawShed,
  vault: drawVault,
};

export function drawRoom(ctx, room, t, state) {
  const paint = ROOM_PAINTERS[room] || drawVault;
  paint(ctx, t, state);
}
