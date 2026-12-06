// scenes.js — painted room backgrounds for the three rooms of Halloway House.
// Every room is drawn with layered gradients and shapes so a screenshot reads
// as a painted scene with one clear focal point, never a flat diagram.

export const STAGE_W = 1280;
export const STAGE_H = 560;
export const FLOOR_Y = 452; // characters stand on this line

function skyGradient(ctx, top, mid, low) {
  const g = ctx.createLinearGradient(0, 0, 0, STAGE_H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, low);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function floorBoards(ctx, y, colorA, colorB) {
  ctx.fillStyle = colorA;
  ctx.fillRect(0, y, STAGE_W, STAGE_H - y);
  ctx.strokeStyle = colorB;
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

function plantCluster(ctx, x, y, scale, hue, t, sway) {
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

function pot(ctx, x, y, w, color) {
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

function rainOnGlass(ctx, t) {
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

function dustMotes(ctx, t) {
  ctx.fillStyle = "rgba(255,240,200,0.35)";
  for (let i = 0; i < 26; i++) {
    const x = ((i * 211 + Math.sin(t * 0.4 + i) * 18 + STAGE_W) % STAGE_W);
    const y = 60 + ((i * 67 + t * 6) % 330);
    ctx.beginPath();
    ctx.arc(x, y, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
}

function glasshouseFrame(ctx) {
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

function drawMoonvine(ctx, t, bloomed) {
  const x = 985;
  const y = 452;
  pot(ctx, x, y - 6, 120, "#7a4a2e");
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

export function drawConservatory(ctx, t, state) {
  skyGradient(ctx, "#2c4a5e", "#46685a", "#22352a");
  const moon = ctx.createRadialGradient(1080, 86, 6, 1080, 86, 90);
  moon.addColorStop(0, "rgba(240,246,220,0.95)");
  moon.addColorStop(0.25, "rgba(220,232,200,0.35)");
  moon.addColorStop(1, "rgba(220,232,200,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(960, 0, 240, 200);
  ctx.fillStyle = "#eef3d8";
  ctx.beginPath();
  ctx.arc(1080, 86, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#33543a";
  ctx.beginPath();
  ctx.moveTo(0, 452);
  ctx.quadraticCurveTo(320, 392, 640, 436);
  ctx.quadraticCurveTo(980, 472, 1280, 420);
  ctx.lineTo(1280, 452);
  ctx.closePath();
  ctx.fill();
  glasshouseFrame(ctx);
  rainOnGlass(ctx, t);
  floorBoards(ctx, FLOOR_Y, "#3d2f22", "#2c2117");
  // stepping stones worn by forty years of Maren's rounds
  ctx.fillStyle = "rgba(214,200,170,0.16)";
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.ellipse(180 + i * 150, 492 + (i % 2) * 22, 42, 9, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // string of small brass lanterns under the glass arch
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
    const lampGlow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 30);
    lampGlow.addColorStop(0, `rgba(255,214,140,${0.75 * flicker})`);
    lampGlow.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = lampGlow;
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
  // deep background foliage silhouettes behind the glass
  ctx.fillStyle = "rgba(18,34,26,0.55)";
  for (let i = 0; i < 6; i++) {
    const bx = 90 + i * 210;
    ctx.beginPath();
    ctx.ellipse(bx, 400, 74, 52, 0, Math.PI, 0);
    ctx.fill();
  }
  plantCluster(ctx, 170, 452, 1.15, 125, t, 3);
  pot(ctx, 170, 446, 84, "#6e4230");
  plantCluster(ctx, 330, 452, 0.9, 105, t, 2.4);
  pot(ctx, 330, 446, 68, "#7a4a2e");
  plantCluster(ctx, 700, 452, 1.0, 140, t, 3.4);
  pot(ctx, 700, 446, 76, "#64402c");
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
  // garden bell (hotspot)
  ctx.strokeStyle = "#2c2117";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(604, 452);
  ctx.lineTo(604, 300);
  ctx.lineTo(656, 300);
  ctx.stroke();
  const swing = state.flags.bellRungAt && t - state.flags.bellRungAt < 1.6
    ? Math.sin((t - state.flags.bellRungAt) * 14) * 0.35 : 0;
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
  drawMoonvine(ctx, t, state.flags.moonvineBloomed);
  // door to shed
  ctx.fillStyle = "#4a3421";
  ctx.fillRect(66, 318, 78, 134);
  ctx.fillStyle = "#5d422a";
  ctx.fillRect(74, 326, 62, 118);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(128, 388, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("POTTING SHED", 105, 308);
  dustMotes(ctx, t);
}

export function drawShed(ctx, t, state) {
  skyGradient(ctx, "#3a3226", "#4d4230", "#2e2619");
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
  floorBoards(ctx, FLOOR_Y, "#43331f", "#31251a");
  // shelves with jars and tools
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
  // workbench + drawer (hotspot)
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
  // boiler + rusty valve (hotspot)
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
  const valveColor = state.flags.valveOiled ? "#c9552e" : "#8a5a3a";
  ctx.strokeStyle = valveColor;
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
  ctx.fillText("BOILER", 1062, 478);
  // door back to conservatory
  ctx.fillStyle = "#4a3421";
  ctx.fillRect(1150, 318, 78, 134);
  ctx.fillStyle = "#5d422a";
  ctx.fillRect(1158, 326, 62, 118);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(1214, 388, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.fillText("CONSERVATORY", 1189, 308);
  // door to vault study (needs brass key)
  ctx.fillStyle = "#33302a";
  ctx.fillRect(300, 300, 92, 152);
  ctx.fillStyle = "#454138";
  ctx.fillRect(308, 308, 76, 136);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(372, 380, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.fillText("SEED VAULT", 346, 290);
  dustMotes(ctx, t);
}

export function drawVault(ctx, t, state) {
  skyGradient(ctx, "#26262e", "#33323c", "#1d1d24");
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
  floorBoards(ctx, FLOOR_Y, "#2e2a24", "#211e19");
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
  // sundial pedestal (hotspot) with carved year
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
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "bold 20px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("1911", 251, 430);
  ctx.font = "12px Georgia";
  ctx.fillText("ADA PLANTED HERE", 251, 446);
  // portrait of Ada
  ctx.fillStyle = "#2c2117";
  ctx.fillRect(452, 96, 128, 164);
  ctx.fillStyle = "#5a4a63";
  ctx.fillRect(460, 104, 112, 148);
  ctx.fillStyle = "#e6c9a8";
  ctx.beginPath();
  ctx.arc(516, 152, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3a2f4a";
  ctx.beginPath();
  ctx.arc(516, 140, 26, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(488, 178, 56, 66);
  ctx.fillStyle = "#d9a441";
  ctx.font = "12px Georgia";
  ctx.fillText("ADA HALLOWAY", 516, 278);
  // seed shelves
  for (let r = 0; r < 3; r++) {
    ctx.fillStyle = "#3c2d1a";
    ctx.fillRect(90, 140 + r * 74, 130, 10);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = ["#8a9a5b", "#b07d4f", "#a4553f"][(r + i) % 3];
      ctx.fillRect(100 + i * 42, 108 + r * 74, 26, 32);
    }
  }
  // the vault door (hotspot) — focal point
  const vx = 830;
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
  ctx.fillText(state.flags.vaultOpen ? "THE EMBER SEED" : "THE SEED VAULT", vx, 486);
  // door back to shed
  ctx.fillStyle = "#4a3421";
  ctx.fillRect(66, 318, 78, 134);
  ctx.fillStyle = "#5d422a";
  ctx.fillRect(74, 326, 62, 118);
  ctx.fillStyle = "#f4c95d";
  ctx.beginPath();
  ctx.arc(128, 388, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8dcc0";
  ctx.font = "13px Georgia";
  ctx.fillText("POTTING SHED", 105, 308);
  dustMotes(ctx, t);
}

export function drawRoom(ctx, room, t, state) {
  if (room === "conservatory") drawConservatory(ctx, t, state);
  else if (room === "shed") drawShed(ctx, t, state);
  else drawVault(ctx, t, state);
}
