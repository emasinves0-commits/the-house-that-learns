// character.js — three silhouettes a screenshot can tell apart at a
// glance. Wren Halloway, the player: mustard coat, dark bob, green
// scarf, always mid-stride. Maren Cobb: tall slate dress, white apron,
// spectacles and a duster she waves when she talks. Silas Vane: dark
// suit, top hat, gold watch chain — a man who prices everything he sees.

const WALK_SPEED = 340;
const CHARACTER_SCALE = 1.34;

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
    // Already standing on the spot: the arrival still fires, so a
    // second click on the same hotspot (oil, then turn) interacts.
    walker.walking = false;
    const arrive = walker.onArrive;
    walker.onArrive = null;
    if (arrive) arrive();
    return;
  }
  walker.walking = true;
  walker.facing = dx > 0 ? 1 : -1;
  const step = Math.min(Math.abs(dx), WALK_SPEED * dt);
  walker.x += Math.sign(dx) * step;
  walker.phase += dt * 11;
}

function castShadow(ctx, x, floorY, width) {
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(x, floorY + 4, width, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function strokeLimb(ctx, color, width, points) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.stroke();
}

function disc(ctx, color, x, y, r) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawWren(ctx, walker, floorY) {
  const bob = walker.walking
    ? Math.abs(Math.sin(walker.phase)) * 4
    : Math.sin(walker.phase * 0.12) * 1.2;
  const legSwing = walker.walking ? Math.sin(walker.phase) * 11 : 0;

  castShadow(ctx, walker.x, floorY, 40);
  ctx.save();
  ctx.translate(walker.x, floorY - bob);
  ctx.scale(walker.facing * CHARACTER_SCALE, CHARACTER_SCALE);

  // legs mid-stride, boots planted at the swing's ends
  strokeLimb(ctx, "#3a3f4a", 8, [[0, -52], [legSwing, -4]]);
  strokeLimb(ctx, "#3a3f4a", 8, [[0, -52], [-legSwing, -4]]);
  ctx.fillStyle = "#2c2117";
  ctx.fillRect(legSwing - 4, -8, 13, 6);
  ctx.fillRect(-legSwing - 4, -8, 13, 6);

  // the mustard coat, flared at the hem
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
  for (let i = 0; i < 3; i++) disc(ctx, "#8a6420", 0, -94 + i * 14, 2);

  // pocket, Ada's journal corner showing
  ctx.strokeStyle = "#b9822e";
  ctx.lineWidth = 1.8;
  ctx.strokeRect(-13, -66, 10, 9);
  ctx.fillStyle = "#e8dcc0";
  ctx.fillRect(-11, -70, 6, 5);

  // green scarf with knitted fringe
  ctx.fillStyle = "#7fae7a";
  ctx.fillRect(-11, -108, 22, 8);
  ctx.fillRect(6, -102, 7, 20);
  ctx.strokeStyle = "#5d8a58";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(7 + i * 2.6, -82);
    ctx.lineTo(7 + i * 2.6, -77);
    ctx.stroke();
  }

  // arm swinging against the stride
  const handX = 18 + (walker.walking ? -legSwing * 0.7 : 2);
  strokeLimb(ctx, "#c08f36", 7, [[10, -98], [handX, -62]]);

  // head under the dark bob, lamplight along its top edge
  disc(ctx, "#eec39a", 1, -122, 13);
  ctx.fillStyle = "#2e2118";
  ctx.beginPath();
  ctx.arc(0, -126, 15, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ctx.fillRect(-15, -128, 7, 24);
  ctx.fillRect(9, -128, 6, 18);
  ctx.strokeStyle = "rgba(244,201,93,0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -127, 13.5, Math.PI * 1.15, Math.PI * 1.65);
  ctx.stroke();

  // eye, brow, and a cheek warmed by the lanterns
  disc(ctx, "#241a10", 7, -121, 1.8);
  ctx.strokeStyle = "#241a10";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(4, -126);
  ctx.lineTo(10, -125.4);
  ctx.stroke();
  ctx.fillStyle = "rgba(217,120,90,0.35)";
  ctx.beginPath();
  ctx.ellipse(9, -116, 3.4, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export function drawMaren(ctx, x, floorY, t, talking) {
  const sway = Math.sin(t * 0.8) * 1.4;
  const dusterLift = talking ? Math.sin(t * 6) * 3 : 0;

  castShadow(ctx, x, floorY, 40);
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(CHARACTER_SCALE, CHARACTER_SCALE);

  // long slate dress with a darker sash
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

  // white apron; its pocket holds the thimble she keeps losing
  ctx.fillStyle = "#e8e2d2";
  ctx.beginPath();
  ctx.moveTo(-11, -84);
  ctx.lineTo(11, -84);
  ctx.lineTo(14, -8);
  ctx.lineTo(-14, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#c9bfa4";
  ctx.lineWidth = 1.6;
  ctx.strokeRect(2, -46, 9, 10);
  ctx.fillStyle = "#d7dee6";
  ctx.beginPath();
  ctx.arc(6.5, -47, 2.6, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = "#b9c4a8";
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-14, -12);
  ctx.lineTo(14, -12);
  ctx.stroke();

  // arms: one still, one working the duster while she talks
  strokeLimb(ctx, "#424e60", 7, [[-11, -110], [-20, -66]]);
  strokeLimb(ctx, "#424e60", 7, [[11, -110], [22 + sway, -70 + dusterLift]]);
  strokeLimb(ctx, "#8a6a42", 4, [[22 + sway, -70], [30 + sway, -52]]);
  ctx.fillStyle = "#c9b896";
  ctx.beginPath();
  ctx.ellipse(32 + sway, -48, 7, 11, 0.5, 0, Math.PI * 2);
  ctx.fill();

  // head, white bun pinned with tortoiseshell
  disc(ctx, "#eec39a", 0, -134, 13);
  ctx.fillStyle = "#e8e8e8";
  ctx.beginPath();
  ctx.arc(-2, -146, 12, Math.PI, 0);
  ctx.fill();
  disc(ctx, "#e8e8e8", -11, -150, 6);
  strokeLimb(ctx, "#8a5a3a", 2.2, [[-16, -154], [-5, -146]]);

  // spectacles: two lenses and a bridge, so the remembering eyes read
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 1.6;
  for (const lensX of [5, -5]) {
    ctx.beginPath();
    ctx.arc(lensX, -133, 4.6, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-0.4, -134);
  ctx.lineTo(0.4, -134);
  ctx.stroke();
  disc(ctx, "#241a10", 5, -133, 1.5);
  disc(ctx, "#241a10", -5, -133, 1.5);

  ctx.restore();
}

export function drawSilas(ctx, x, floorY, t) {
  castShadow(ctx, x, floorY, 40);
  ctx.save();
  ctx.translate(x, floorY);
  ctx.scale(CHARACTER_SCALE, CHARACTER_SCALE);

  // dark suit over a white shirt and wine tie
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

  // head under the top hat, its band the same wine as the tie
  disc(ctx, "#eec39a", 0, -128, 12);
  ctx.fillStyle = "#17141c";
  ctx.fillRect(-16, -140, 32, 5);
  ctx.fillRect(-10, -156, 20, 17);
  ctx.fillStyle = "#7a2e3a";
  ctx.fillRect(-10, -143, 20, 3.4);

  // gold watch chain across the waistcoat — he prices everything
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-9, -88);
  ctx.quadraticCurveTo(0, -78, 9, -88);
  ctx.stroke();
  disc(ctx, "#f4c95d", 9, -86, 3);

  disc(ctx, "#241a10", 4, -127, 1.6);

  // cane with a brass knob, planted like a full stop
  strokeLimb(ctx, "#17141c", 4, [[14, -96], [24, -40]]);
  disc(ctx, "#d9a441", 14, -97, 3.2);

  ctx.restore();
}

// Dialogue portraits reuse the stage figures at half scale.
export function drawPortrait(ctx, who) {
  ctx.clearRect(0, 0, 84, 104);
  ctx.save();
  ctx.translate(42, 100);
  ctx.scale(0.5, 0.5);
  if (who === "maren") drawMaren(ctx, 0, 0, 0, false);
  else if (who === "silas") drawSilas(ctx, 0, 0, 0);
  else drawWren(ctx, { x: 0, facing: 1, walking: false, phase: 0 }, 0);
  ctx.restore();
}
