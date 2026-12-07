// character.js — the people, drawn as silhouettes with one telling detail each.
//
// Wren is the player: a small figure in a rust-red coat who walks to
// whatever you click before touching it. Maren is tall and grey-bunned,
// holding a teacup she never drinks from. Silas wears a long coat and a
// hat brim you could hide a verdict under. Each reads by silhouette
// alone, which is how the house prefers its people.

const GROUND_Y = 452;

export function createWren() {
  return { x: 480, targetX: 480, facing: 1, walkPhase: 0, onArrive: null };
}

export function walkWrenTo(wren, x, onArrive) {
  wren.targetX = Math.max(40, Math.min(920, x));
  wren.onArrive = onArrive ?? null;
}

// Moves Wren toward the target; fires the pending action on arrival so
// clicks feel answered at once but never teleport.
export function updateWren(wren, dtMs) {
  const speed = 0.34; // pixels per millisecond
  const dx = wren.targetX - wren.x;
  if (Math.abs(dx) < 3) {
    wren.x = wren.targetX;
    wren.walkPhase = 0;
    if (wren.onArrive) {
      const arrive = wren.onArrive;
      wren.onArrive = null;
      arrive();
    }
    return;
  }
  wren.facing = dx > 0 ? 1 : -1;
  wren.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dtMs);
  wren.walkPhase += dtMs * 0.012;
}

export function drawWren(ctx, wren) {
  const x = wren.x;
  const bob = Math.abs(Math.sin(wren.walkPhase)) * 3;
  const y = GROUND_Y - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wren.facing, 1);
  // coat
  ctx.fillStyle = '#8a3b2a';
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(-7, -52);
  ctx.quadraticCurveTo(0, -58, 7, -52);
  ctx.lineTo(11, 0);
  ctx.closePath();
  ctx.fill();
  // legs mid-stride
  ctx.strokeStyle = '#3a2a20';
  ctx.lineWidth = 4;
  const stride = Math.sin(wren.walkPhase) * 7;
  ctx.beginPath();
  ctx.moveTo(-3, -2);
  ctx.lineTo(-3 + stride, 10);
  ctx.moveTo(3, -2);
  ctx.lineTo(3 - stride, 10);
  ctx.stroke();
  // head + hair
  ctx.fillStyle = '#e6c39a';
  ctx.beginPath();
  ctx.arc(0, -64, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.arc(-1, -68, 9, Math.PI * 0.9, Math.PI * 2.05);
  ctx.fill();
  ctx.restore();
}

export function drawMaren(ctx, x, groundY = GROUND_Y) {
  ctx.save();
  ctx.translate(x, groundY);
  // long grey dress
  ctx.fillStyle = '#5d5a66';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-9, -96);
  ctx.quadraticCurveTo(0, -104, 9, -96);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  // shawl
  ctx.fillStyle = '#7a7466';
  ctx.beginPath();
  ctx.moveTo(-13, -78);
  ctx.quadraticCurveTo(0, -70, 13, -78);
  ctx.lineTo(10, -58);
  ctx.quadraticCurveTo(0, -64, -10, -58);
  ctx.closePath();
  ctx.fill();
  // head + bun
  ctx.fillStyle = '#e6c39a';
  ctx.beginPath();
  ctx.arc(0, -112, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b9b4a8';
  ctx.beginPath();
  ctx.arc(0, -124, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -117, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  // the teacup she never drinks from
  ctx.strokeStyle = '#e8ddc9';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(14, -72, 5, 0, Math.PI);
  ctx.stroke();
  ctx.restore();
}

export function drawSilas(ctx, x, groundY = GROUND_Y) {
  ctx.save();
  ctx.translate(x, groundY);
  // long coat
  ctx.fillStyle = '#23272e';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-8, -104);
  ctx.quadraticCurveTo(0, -112, 8, -104);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  // pale scarf — the one light thing about him
  ctx.fillStyle = '#cbbf9e';
  ctx.fillRect(-5, -98, 10, 26);
  // head
  ctx.fillStyle = '#dfc09a';
  ctx.beginPath();
  ctx.arc(0, -118, 9, 0, Math.PI * 2);
  ctx.fill();
  // hat brim wide enough to hide a verdict under
  ctx.fillStyle = '#171a1f';
  ctx.fillRect(-19, -128, 38, 4);
  ctx.fillRect(-9, -142, 18, 15);
  ctx.restore();
}
