// scenes.js — the painted rooms.
//
// Every room is drawn with canvas paths at runtime: no image files, no
// network, nothing borrowed. Furniture is painted inside the same
// rectangles hotspots.js makes clickable, so the thing that looks
// usable is the thing that answers. A soft pulse marks each live
// hotspot — the house pointing, politely, at what it is willing to
// discuss.

import { drawMaren, drawSilas } from './character.js';
import { currentSundialYear } from './puzzles.js';

const FLOOR_Y = 452;

export function paintRoom(ctx, state, time) {
  switch (state.room) {
    case 'cover':
    case 'hall':
      paintHall(ctx, state, time);
      break;
    case 'kitchen':
      paintKitchen(ctx, state, time);
      break;
    case 'garden':
      paintGarden(ctx, state, time);
      break;
    case 'vault':
      paintVault(ctx, state, time);
      break;
    default:
      paintHall(ctx, state, time);
  }
}

export function drawHotspotPulses(ctx, hotspots, time, hoveredId) {
  ctx.save();
  for (const hotspot of hotspots) {
    const r = hotspot.rect;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2;
    const pulse = 3 + Math.sin(time * 0.004 + cx) * 1.4;
    ctx.strokeStyle = hotspot.id === hoveredId ? 'rgba(232,200,122,0.95)' : 'rgba(232,200,122,0.45)';
    ctx.lineWidth = hotspot.id === hoveredId ? 2 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy, pulse + 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,200,122,0.8)';
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, Math.PI * 2);
    ctx.fill();
    if (hotspot.id === hoveredId) {
      ctx.font = '13px Georgia, serif';
      ctx.fillStyle = '#f0e6d2';
      ctx.textAlign = 'center';
      ctx.fillText(hotspot.label, cx, r.y - 8);
      ctx.textAlign = 'left';
    }
  }
  ctx.restore();
}

function paintHall(ctx, state, time) {
  const f = state.flags;
  // wall + floor
  ctx.fillStyle = '#2e2118';
  ctx.fillRect(0, 34, 960, 300);
  ctx.fillStyle = '#241a10';
  for (let x = 0; x < 960; x += 80) ctx.fillRect(x, 34, 3, 300);
  ctx.fillStyle = '#1c130b';
  ctx.fillRect(0, 334, 960, FLOOR_Y - 334 + 20);
  ctx.strokeStyle = '#33241a';
  for (let x = 20; x < 960; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 334);
    ctx.lineTo(x - 30, FLOOR_Y + 20);
    ctx.stroke();
  }

  paintDoor(ctx, 24, 180, 'KITCHEN');
  paintDoor(ctx, 872, 180, 'GARDEN');
  if (state.room === 'cover') paintFrontDoor(ctx);
  paintLampGlow(ctx, time);
  paintRug(ctx);
  paintBell(ctx, time, f.bellRung);
  paintVine(ctx, f.vineOpen, time);
  paintPot(ctx, f);
  paintDesk(ctx, state);
  drawMaren(ctx, 672);
}

function paintFrontDoor(ctx) {
  ctx.save();
  ctx.fillStyle = '#46331d';
  ctx.fillRect(400, 210, 160, 230);
  ctx.strokeStyle = '#17100a';
  ctx.lineWidth = 4;
  ctx.strokeRect(400, 210, 160, 230);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 2;
  ctx.strokeRect(418, 228, 124, 88);
  ctx.strokeRect(418, 332, 124, 88);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(538, 328, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8ddc9';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('COME IN', 480, 198);
  ctx.textAlign = 'left';
  ctx.restore();
}

function paintLampGlow(ctx, time) {
  ctx.save();
  const flicker = 0.16 + Math.sin(time * 0.005) * 0.02;
  const glow = ctx.createRadialGradient(480, 170, 10, 480, 170, 300);
  glow.addColorStop(0, `rgba(232,200,122,${flicker + 0.1})`);
  glow.addColorStop(1, 'rgba(232,200,122,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(180, 34, 600, 400);
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath();
  ctx.arc(480, 170, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#17100a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(480, 34);
  ctx.lineTo(480, 163);
  ctx.stroke();
  ctx.restore();
}

function paintRug(ctx) {
  ctx.save();
  ctx.fillStyle = '#4a2c22';
  ctx.beginPath();
  ctx.ellipse(480, 438, 230, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(480, 438, 200, 19, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function paintDoor(ctx, x, y, label) {
  ctx.save();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x, y, 66, 210);
  ctx.strokeStyle = '#17100a';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 66, 210);
  ctx.fillStyle = '#c9a44a';
  ctx.beginPath();
  ctx.arc(x + 52, y + 110, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#9a8c72';
  ctx.font = '9px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + 33, y - 6);
  ctx.textAlign = 'left';
  ctx.restore();
}

function paintBell(ctx, time, rung) {
  const sway = rung ? Math.sin(time * 0.006) * 0.06 : 0;
  ctx.save();
  ctx.translate(748, 118);
  ctx.rotate(sway);
  ctx.strokeStyle = '#17100a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.fillStyle = '#8f7a3a';
  ctx.beginPath();
  ctx.moveTo(-6, 2);
  ctx.quadraticCurveTo(-26, 30, -28, 58);
  ctx.lineTo(28, 58);
  ctx.quadraticCurveTo(26, 30, 6, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6e5c2a';
  ctx.fillRect(-30, 56, 60, 7);
  ctx.beginPath();
  ctx.arc(0, 70, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a68d5f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 74);
  ctx.lineTo(0, 118);
  ctx.stroke();
  ctx.restore();
}

function paintVine(ctx, open, time) {
  ctx.save();
  ctx.strokeStyle = '#3f5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(800, 440);
  ctx.bezierCurveTo(780, 360, 840, 320, 825, 260);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(860, 440);
  ctx.bezierCurveTo(880, 370, 830, 330, 845, 270);
  ctx.stroke();
  ctx.fillStyle = '#4d6e38';
  for (const [x, y] of [[795, 380], [835, 330], [865, 390], [820, 290], [880, 320]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 7, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (open) {
    ctx.fillStyle = '#f4ecd8';
    for (const [x, y] of [[810, 300], [855, 350], [790, 410], [875, 290], [835, 405]]) {
      for (let p = 0; p < 5; p += 1) {
        const angle = (p / 5) * Math.PI * 2 + time * 0.0004;
        ctx.beginPath();
        ctx.ellipse(x + Math.cos(angle) * 7, y + Math.sin(angle) * 7, 6, 3.4, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#e8c87a';
      ctx.beginPath();
      ctx.arc(x, y, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f4ecd8';
    }
  } else {
    ctx.fillStyle = '#5a6e45';
    for (const [x, y] of [[810, 300], [855, 350], [790, 410]]) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function paintPot(ctx, flags) {
  ctx.save();
  ctx.fillStyle = '#7a4630';
  ctx.beginPath();
  ctx.moveTo(128, 372);
  ctx.lineTo(208, 372);
  ctx.lineTo(196, 442);
  ctx.lineTo(140, 442);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8f563c';
  ctx.fillRect(122, 358, 92, 16);
  ctx.fillStyle = '#2c2016';
  ctx.fillRect(132, 360, 72, 8);
  if (!flags.vineOpen) {
    ctx.fillStyle = '#e8c87a';
    ctx.beginPath();
    ctx.arc(168, 364, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintDesk(ctx, state) {
  const f = state.flags;
  ctx.save();
  ctx.fillStyle = '#4a3520';
  ctx.fillRect(296, 344, 184, 14);
  ctx.fillRect(304, 358, 14, 84);
  ctx.fillRect(458, 358, 14, 84);
  // drawer face
  ctx.fillStyle = f.drawerOpen ? '#2c1f12' : '#5a4026';
  ctx.fillRect(300, 352, 176, 84);
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 2;
  ctx.strokeRect(312, 364, 152, 60);
  if (f.drawerOpen) {
    ctx.fillStyle = '#e8ddc9';
    ctx.fillRect(352, 378, 72, 34);
    ctx.fillStyle = '#5a4630';
    ctx.font = '10px Georgia, serif';
    ctx.fillText('the note', 366, 398);
  } else {
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(388, 394, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a6f45';
    ctx.beginPath();
    ctx.ellipse(388, 394, 16, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  // thimble on the desk, until taken
  if (!state.inventory.includes('thimble') && !f.drawerOpen) {
    ctx.fillStyle = '#c9ccd4';
    ctx.beginPath();
    ctx.moveTo(362, 344);
    ctx.quadraticCurveTo(360, 322, 372, 322);
    ctx.quadraticCurveTo(384, 322, 382, 344);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function paintKitchen(ctx, state, time) {
  const f = state.flags;
  ctx.fillStyle = '#26303a';
  ctx.fillRect(0, 34, 960, 300);
  ctx.fillStyle = '#1b232c';
  for (let x = 0; x < 960; x += 64) ctx.fillRect(x, 34, 2, 300);
  ctx.fillStyle = '#141a20';
  ctx.fillRect(0, 334, 960, FLOOR_Y - 334 + 20);

  // window, with the year written in steam once the stove has spoken
  ctx.save();
  ctx.fillStyle = f.steamRisen ? '#aebfc6' : '#5d707c';
  ctx.fillRect(110, 110, 190, 150);
  ctx.strokeStyle = '#10161c';
  ctx.lineWidth = 5;
  ctx.strokeRect(110, 110, 190, 150);
  ctx.beginPath();
  ctx.moveTo(205, 110);
  ctx.lineTo(205, 260);
  ctx.moveTo(110, 185);
  ctx.lineTo(300, 185);
  ctx.stroke();
  if (f.steamRisen) {
    ctx.fillStyle = '#22303a';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('1911', 205, 200);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  // stove + kettle
  ctx.save();
  ctx.fillStyle = '#31363e';
  ctx.fillRect(380, 290, 190, 130);
  ctx.fillStyle = '#22262d';
  ctx.fillRect(396, 318, 70, 60);
  ctx.fillStyle = f.steamRisen ? '#e07b39' : '#101216';
  ctx.fillRect(406, 332, 50, 34);
  ctx.strokeStyle = '#101216';
  ctx.lineWidth = 3;
  ctx.strokeRect(380, 290, 190, 130);
  ctx.fillStyle = '#454c57';
  ctx.beginPath();
  ctx.moveTo(440, 290);
  ctx.quadraticCurveTo(430, 258, 462, 254);
  ctx.quadraticCurveTo(496, 258, 488, 290);
  ctx.closePath();
  ctx.fill();
  if (f.steamRisen) {
    ctx.fillStyle = 'rgba(230,238,242,0.75)';
    for (let i = 0; i < 3; i += 1) {
      const rise = ((time * 0.03 + i * 40) % 90);
      ctx.beginPath();
      ctx.arc(492 + Math.sin(time * 0.004 + i) * 6, 252 - rise, 9 + rise * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // shelf with the oil, until taken
  ctx.save();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(630, 240, 112, 10);
  if (!state.inventory.includes('oil') && !f.steamRisen) {
    ctx.fillStyle = '#b8862e';
    ctx.fillRect(668, 202, 34, 38);
    ctx.beginPath();
    ctx.moveTo(690, 202);
    ctx.lineTo(706, 186);
    ctx.lineTo(710, 192);
    ctx.lineTo(698, 202);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  paintDoor(ctx, 872, 180, 'HALL');
}

function paintGarden(ctx, state, time) {
  const f = state.flags;
  ctx.fillStyle = '#1d2b33';
  ctx.fillRect(0, 34, 960, 240);
  ctx.fillStyle = '#e8ddc9';
  ctx.beginPath();
  ctx.arc(850, 90, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#22391f';
  ctx.fillRect(0, 274, 960, FLOOR_Y - 274 + 20);
  ctx.fillStyle = '#2c4a28';
  for (let x = 12; x < 960; x += 46) {
    ctx.beginPath();
    ctx.moveTo(x, 300 + (x % 70));
    ctx.lineTo(x + 4, 282 + (x % 70));
    ctx.lineTo(x + 8, 300 + (x % 70));
    ctx.closePath();
    ctx.fill();
  }

  // rain barrel
  ctx.save();
  ctx.fillStyle = '#5a4026';
  ctx.fillRect(140, 320, 96, 110);
  ctx.strokeStyle = '#2c1f12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(140, 352);
  ctx.lineTo(236, 352);
  ctx.moveTo(140, 398);
  ctx.lineTo(236, 398);
  ctx.stroke();
  ctx.fillStyle = '#7fa3b8';
  ctx.fillRect(144, 316, 88, 8);
  ctx.restore();

  // sundial
  ctx.save();
  ctx.fillStyle = '#6b6f66';
  ctx.fillRect(470, 330, 50, 90);
  ctx.fillStyle = '#8b8f83';
  ctx.beginPath();
  ctx.ellipse(495, 322, 72, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3c4038';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#3c4038';
  ctx.beginPath();
  ctx.moveTo(495, 322);
  ctx.lineTo(495, 282);
  ctx.lineTo(518, 322);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f0e6d2';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(currentSundialYear()), 495, 262);
  ctx.font = '11px Georgia, serif';
  ctx.fillStyle = '#9a8c72';
  ctx.fillText('click to turn the years', 495, 280);
  ctx.textAlign = 'left';
  ctx.restore();

  // the vault path: thorns until the sundial turns
  ctx.save();
  if (f.sundialSet) {
    ctx.fillStyle = '#3a332a';
    ctx.beginPath();
    ctx.moveTo(810, 420);
    ctx.lineTo(900, 420);
    ctx.lineTo(880, 320);
    ctx.lineTo(830, 320);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#cbbf9e';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('the path is open', 855, 452);
    ctx.textAlign = 'left';
  } else {
    ctx.strokeStyle = '#2c4a28';
    ctx.lineWidth = 4;
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(795 + i * 22, 420);
      ctx.quadraticCurveTo(800 + i * 22, 350, 820 + i * 18, 310);
      ctx.stroke();
    }
    ctx.fillStyle = '#9a8c72';
    ctx.font = '12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('thorns', 855, 452);
    ctx.textAlign = 'left';
  }
  ctx.restore();

  paintDoor(ctx, 24, 180, 'HALL');
}

function paintVault(ctx, state, time) {
  const f = state.flags;
  ctx.fillStyle = '#1a1d22';
  ctx.fillRect(0, 34, 960, 300);
  ctx.strokeStyle = '#262b33';
  for (let y = 70; y < 334; y += 44) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(960, y);
    ctx.stroke();
  }
  ctx.fillStyle = '#12151a';
  ctx.fillRect(0, 334, 960, FLOOR_Y - 334 + 20);

  if (f.ending === 'bloom') {
    ctx.fillStyle = 'rgba(240,230,210,0.16)';
    ctx.beginPath();
    ctx.moveTo(430, 420);
    ctx.lineTo(530, 420);
    ctx.lineTo(620, 34);
    ctx.lineTo(340, 34);
    ctx.closePath();
    ctx.fill();
  }

  // the round door
  ctx.save();
  ctx.fillStyle = f.vaultOpen ? '#0c0e11' : '#2c313a';
  ctx.beginPath();
  ctx.arc(480, 295, 105, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6f45';
  ctx.lineWidth = 6;
  ctx.stroke();
  if (!f.vaultOpen) {
    ctx.strokeStyle = '#454c57';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(480, 295, 78, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#c9a44a';
    ctx.beginPath();
    ctx.arc(480, 295, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(476, 295, 8, 20);
  } else {
    ctx.fillStyle = '#f4ecd8';
    for (const [x, y] of [[440, 250], [500, 300], [465, 345], [525, 235]]) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // the way back
  ctx.save();
  ctx.fillStyle = '#3a332a';
  ctx.beginPath();
  ctx.moveTo(80, 440);
  ctx.lineTo(210, 440);
  ctx.lineTo(180, 370);
  ctx.lineTo(110, 370);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9a8c72';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('the way back', 145, 460);
  ctx.textAlign = 'left';
  ctx.restore();

  if (f.vaultOpen) drawSilas(ctx, 712);
}
