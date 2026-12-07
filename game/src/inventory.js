// inventory.js — the four things worth carrying, and the strip that holds them.
//
// The strip lives along the bottom of the canvas. Clicking a slot selects
// the item; clicking it again puts it back. While an item is selected the
// next hotspot click becomes a guess, which the house judges.

export const ITEM_DEFS = {
  rainwater: {
    name: 'Jar of Rainwater',
    blurb: 'Cold, grey, and patient. The bell has been thirsty for years.',
    paint: paintRainwaterJar,
  },
  thimble: {
    name: 'Silver Thimble',
    blurb: 'Maren lost it in 1911. The drawer still misses it.',
    paint: paintThimble,
  },
  oil: {
    name: 'Lamp Oil',
    blurb: 'Smells of kitchens and decisions. The stove knows what to do.',
    paint: paintOilCan,
  },
  brasskey: {
    name: 'Brass Key',
    blurb: 'Warm from the plant pot. It fits exactly one door in this house.',
    paint: paintBrassKey,
  },
};

export const STRIP = { y: 478, height: 56, slot: 64, gap: 10, x: 16 };

export function giveItem(state, itemId) {
  if (!state.inventory.includes(itemId)) state.inventory.push(itemId);
}

export function takeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function itemAt(state, x, y) {
  if (y < STRIP.y || y > STRIP.y + STRIP.height) return null;
  for (let i = 0; i < state.inventory.length; i += 1) {
    const slotX = STRIP.x + i * (STRIP.slot + STRIP.gap);
    if (x >= slotX && x <= slotX + STRIP.slot) return state.inventory[i];
  }
  return null;
}

export function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(12, 9, 6, 0.88)';
  ctx.fillRect(0, STRIP.y - 6, 960, STRIP.height + 12);
  ctx.strokeStyle = '#5a4630';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, STRIP.y - 6);
  ctx.lineTo(960, STRIP.y - 6);
  ctx.stroke();

  ctx.fillStyle = '#9a8c72';
  ctx.font = '11px Georgia, serif';
  ctx.fillText('CARRYING', STRIP.x, STRIP.y + 4);

  if (state.inventory.length === 0) {
    ctx.fillStyle = '#6f624d';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText('nothing yet — the house is watching your empty hands', STRIP.x, STRIP.y + 32);
  }

  state.inventory.forEach((itemId, i) => {
    const slotX = STRIP.x + i * (STRIP.slot + STRIP.gap);
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#4a3820' : '#241a10';
    ctx.strokeStyle = selected ? '#e8c87a' : '#5a4630';
    ctx.lineWidth = selected ? 2 : 1;
    roundRect(ctx, slotX, STRIP.y + 8, STRIP.slot, STRIP.slot - 16, 6);
    ctx.fill();
    ctx.stroke();
    ITEM_DEFS[itemId].paint(ctx, slotX + STRIP.slot / 2, STRIP.y + 30);
  });

  if (state.selectedItem) {
    ctx.fillStyle = '#e8c87a';
    ctx.font = '13px Georgia, serif';
    const def = ITEM_DEFS[state.selectedItem];
    ctx.fillText(`${def.name} — now click a target to guess`, 320, STRIP.y + 24);
    ctx.fillStyle = '#9a8c72';
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillText(def.blurb, 320, STRIP.y + 42);
  }
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintRainwaterJar(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#7fa3b8';
  ctx.strokeStyle = '#2c3e4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 9, cy - 14);
  ctx.lineTo(cx + 9, cy - 14);
  ctx.lineTo(cx + 12, cy + 12);
  ctx.lineTo(cx - 12, cy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#a8c8da';
  ctx.fillRect(cx - 10, cy - 4, 20, 5);
  ctx.restore();
}

function paintThimble(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#c9ccd4';
  ctx.strokeStyle = '#565b66';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + 12);
  ctx.quadraticCurveTo(cx - 12, cy - 14, cx, cy - 14);
  ctx.quadraticCurveTo(cx + 12, cy - 14, cx + 11, cy + 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#8a8f9a';
  for (const [dx, dy] of [[-5, -6], [0, -9], [5, -6], [-3, 0], [3, 0]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, cy + dy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function paintOilCan(ctx, cx, cy) {
  ctx.save();
  ctx.fillStyle = '#b8862e';
  ctx.strokeStyle = '#5e4310';
  ctx.lineWidth = 2;
  ctx.fillRect(cx - 10, cy - 6, 20, 19);
  ctx.strokeRect(cx - 10, cy - 6, 20, 19);
  ctx.beginPath();
  ctx.moveTo(cx + 4, cy - 6);
  ctx.lineTo(cx + 14, cy - 16);
  ctx.lineTo(cx + 16, cy - 12);
  ctx.lineTo(cx + 9, cy - 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e8c87a';
  ctx.beginPath();
  ctx.arc(cx, cy + 3, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function paintBrassKey(ctx, cx, cy) {
  ctx.save();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 4, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 3, cy + 1);
  ctx.lineTo(cx + 13, cy + 12);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 8, cy + 8);
  ctx.lineTo(cx + 12, cy + 4);
  ctx.moveTo(cx + 12, cy + 11);
  ctx.lineTo(cx + 16, cy + 7);
  ctx.stroke();
  ctx.restore();
}
