// character.js — Wren Halloway (the player) and Maren Cobb (the housekeeper
// who remembers). Both are drawn to read by silhouette: Wren in a mustard
// coat with a bob of dark hair, Maren tall in a slate dress with a white bun.

export function makeWalker(x) {
  return { x, targetX: x, facing: 1, walking: false, phase: 0, onArrive: null };
}

export function walkTo(walker, x, onArrive) {
  walker.targetX = Math.max(60, Math.min(1220, x));
  walker.onArrive = onArrive || null;
}

export function updateWalker(walker, dt) {
  const dx = walker.targetX - walker.x;
  if (Math.abs(dx) < 3) {
    if (walker.walking) {
      walker.walking = false;
      const cb = walker.onArrive;
      walker.onArrive = null;
      if (cb) cb();
    }
    return;
  }
  walker.walking = true;
  walker.facing = dx > 0 ? 1 : -1;
  const speed = 260;
  walker.x += Math.sign(dx) * Math.min(Math.abs(dx), speed * dt);
  walker.phase += dt * 11;
}

function shadow(ctx, x, y, w) {
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, y + 4, w, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWren(ctx, walker, floorY) {
  const { x, facing, walking, phase } = walker;
  const bob = walking ? Math.abs(Math.sin(phase)) * 4 : Math.sin(phase * 0.12) * 1.2;
  const legSwing = walking ? Math.sin(phase) * 11 : 0;
  const y = floorY - bob;
  shadow(ctx, x, floorY, 30);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing, 1);
  // legs
  ctx.strokeStyle = "#3a3f4a";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(legSwing, -4);
  ctx.moveTo(0, -52);
  ctx.lineTo(-legSwing, -4);
  ctx.stroke();
  // boots
  ctx.fillStyle = "#2c2117";
  ctx.fillRect(legSwing - 4, -8, 13, 6);
  ctx.fillRect(-legSwing - 4, -8, 13, 6);
  // mustard coat
  ctx.fillStyle = "#d9a441";
  ctx.beginPath();
  ctx.moveTo(-15, -52);
  ctx.lineTo(-12, -104);
  ctx.quadraticCurveTo(0, -112, 12, -104);
  ctx.lineTo(16, -52);
  ctx.quadraticCurveTo(0, -44, -15, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#b9822e";
  ctx.fillRect(-2, -104, 4, 54);
  // scarf
  ctx.fillStyle = "#7fae7a";
  ctx.fillRect(-11, -108, 22, 8);
  ctx.fillRect(6, -102, 7, 20);
  // arm
  ctx.strokeStyle = "#c08f36";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(10, -98);
  ctx.lineTo(18 + (walking ? -legSwing * 0.7 : 2), -62);
  ctx.stroke();
  // head + bob hair
  ctx.fillStyle = "#eec39a";
  ctx.beginPath();
  ctx.arc(1, -122, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#2e2118";
  ctx.beginPath();
  ctx.arc(0, -126, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-15, -128, 7, 24);
  ctx.fillRect(9, -128, 6, 18);
  // eye
  ctx.fillStyle = "#241a10";
  ctx.beginPath();
  ctx.arc(7, -121, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawMaren(ctx, x, floorY, t, talking) {
  const sway = Math.sin(t * 0.8) * 1.4;
  shadow(ctx, x, floorY, 30);
  ctx.save();
  ctx.translate(x, floorY);
  // long slate dress
  ctx.fillStyle = "#4a5568";
  ctx.beginPath();
  ctx.moveTo(-20, 0);
  ctx.lineTo(-12, -118);
  ctx.quadraticCurveTo(0, -126, 12, -118);
  ctx.lineTo(20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#3d4757";
  ctx.fillRect(-13, -86, 26, 6);
  // apron
  ctx.fillStyle = "#e8e2d2";
  ctx.beginPath();
  ctx.moveTo(-11, -84);
  ctx.lineTo(11, -84);
  ctx.lineTo(14, -8);
  ctx.lineTo(-14, -8);
  ctx.closePath();
  ctx.fill();
  // arms, one holding a duster
  ctx.strokeStyle = "#424e60";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-11, -110);
  ctx.lineTo(-20, -66);
  ctx.moveTo(11, -110);
  ctx.lineTo(22 + sway, -70 + (talking ? Math.sin(t * 6) * 3 : 0));
  ctx.stroke();
  ctx.strokeStyle = "#8a6a42";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(22 + sway, -70);
  ctx.lineTo(30 + sway, -52);
  ctx.stroke();
  ctx.fillStyle = "#c9b896";
  ctx.beginPath();
  ctx.ellipse(32 + sway, -48, 7, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();
  // head, white bun, spectacles
  ctx.fillStyle = "#eec39a";
  ctx.beginPath();
  ctx.arc(0, -134, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e8e8e8";
  ctx.beginPath();
  ctx.arc(-2, -146, 12, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-11, -150, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(4, -133, 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#241a10";
  ctx.beginPath();
  ctx.arc(4, -133, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawSilas(ctx, x, floorY, t) {
  shadow(ctx, x, floorY, 30);
  ctx.save();
  ctx.translate(x, floorY);
  ctx.fillStyle = "#2e2a33";
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-11, -112);
  ctx.quadraticCurveTo(0, -120, 11, -112);
  ctx.lineTo(16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#e8e2d2";
  ctx.fillRect(-4, -112, 8, 26);
  ctx.fillStyle = "#7a2e3a";
  ctx.fillRect(-2, -112, 4, 20);
  ctx.fillStyle = "#eec39a";
  ctx.beginPath();
  ctx.arc(0, -128, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#17141c";
  ctx.fillRect(-16, -140, 32, 5);
  ctx.fillRect(-10, -156, 20, 17);
  ctx.strokeStyle = "#17141c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -96);
  ctx.lineTo(24, -40);
  ctx.stroke();
  ctx.restore();
}

export function drawPortrait(ctx, who) {
  ctx.clearRect(0, 0, 84, 104);
  ctx.save();
  ctx.translate(42, 102);
  ctx.scale(0.6, 0.6);
  if (who === "maren") drawMaren(ctx, 0, 0, 0, false);
  else if (who === "silas") drawSilas(ctx, 0, 0, 0);
  else drawWren(ctx, { x: 0, facing: 1, walking: false, phase: 0 }, 0);
  ctx.restore();
}
