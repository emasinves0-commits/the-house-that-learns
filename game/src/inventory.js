// inventory.js — what Wren carries in her coat pockets. Each object is
// drawn as a small painted icon on a 40×40 canvas so the strip under the
// stage reads at a glance, and each carries a one-line blurb that teaches
// the story's order to anyone who clicks it.

export const ITEMS = {
  "rain-jar": { name: "Rain Jar", blurb: "An empty jar. Rainwater only, Maren said — never tap water." },
  "rain-jar-full": { name: "Jar of Rainwater", blurb: "Cold rainwater, caught from the barrel." },
  "brass-key": { name: "Brass Key", blurb: "Hidden in the moonvine's pot. It smells of night flowers." },
  "silver-thimble": { name: "Silver Thimble", blurb: "Maren's thimble, lost in the watering can's spout." },
  "oil-can": { name: "Oil Can", blurb: "From Ada's drawer. For things that stick every winter." },
  "journal-page": { name: "Journal Page", blurb: "\"The vault keeps the year I first planted. It is carved where the sun tells time.\"" },
  "ember-seed": { name: "The Ember Seed", blurb: "Warm as a held coal. Ada's last seed. Silas would pay a fortune." },
};

export function makeInventory() {
  return { items: [], selected: null };
}

export function giveItem(inv, id) {
  if (!inv.items.includes(id)) inv.items.push(id);
}

export function removeItem(inv, id) {
  inv.items = inv.items.filter((held) => held !== id);
  if (inv.selected === id) inv.selected = null;
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

function paintJar(ctx, filled) {
  ctx.fillStyle = "#b9d2dc";
  ctx.fillRect(12, 10, 16, 24);
  ctx.fillStyle = "#8fb2c2";
  ctx.fillRect(10, 6, 20, 5);
  if (filled) {
    ctx.fillStyle = "#5f93ad";
    ctx.fillRect(13, 17, 14, 16);
  }
}

function paintKey(ctx) {
  ctx.strokeStyle = "#d9a441";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(13, 20, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(19, 20);
  ctx.lineTo(34, 20);
  ctx.moveTo(29, 20);
  ctx.lineTo(29, 27);
  ctx.moveTo(34, 20);
  ctx.lineTo(34, 26);
  ctx.stroke();
}

function paintThimble(ctx) {
  ctx.fillStyle = "#c8ccd2";
  ctx.beginPath();
  ctx.moveTo(12, 30);
  ctx.quadraticCurveTo(12, 10, 20, 10);
  ctx.quadraticCurveTo(28, 10, 28, 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#8f959e";
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.beginPath();
      ctx.arc(16 + col * 4, 16 + row * 5, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function paintOilCan(ctx) {
  ctx.fillStyle = "#8a9a5b";
  ctx.fillRect(11, 16, 18, 18);
  ctx.strokeStyle = "#8a9a5b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, 16);
  ctx.lineTo(33, 7);
  ctx.stroke();
  ctx.fillStyle = "#5d6b3e";
  ctx.fillRect(15, 11, 10, 5);
}

function paintJournalPage(ctx) {
  ctx.fillStyle = "#efe3c2";
  ctx.fillRect(10, 6, 20, 28);
  ctx.strokeStyle = "#9a8a68";
  ctx.lineWidth = 1.6;
  for (let line = 0; line < 5; line++) {
    const y = 13 + line * 4.6;
    ctx.beginPath();
    ctx.moveTo(14, y);
    ctx.lineTo(26 - (line % 2) * 4, y);
    ctx.stroke();
  }
}

function paintEmberSeed(ctx) {
  const glow = ctx.createRadialGradient(20, 20, 2, 20, 20, 15);
  glow.addColorStop(0, "#ffe9b0");
  glow.addColorStop(0.5, "#e07a3f");
  glow.addColorStop(1, "rgba(224,122,63,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(20, 20, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#a4552e";
  ctx.beginPath();
  ctx.ellipse(20, 21, 5.4, 7.4, 0.3, 0, Math.PI * 2);
  ctx.fill();
}

const ICON_PAINTERS = {
  "rain-jar": (ctx) => paintJar(ctx, false),
  "rain-jar-full": (ctx) => paintJar(ctx, true),
  "brass-key": paintKey,
  "silver-thimble": paintThimble,
  "oil-can": paintOilCan,
  "journal-page": paintJournalPage,
  "ember-seed": paintEmberSeed,
};

function drawIcon(ctx, id) {
  ctx.clearRect(0, 0, 40, 40);
  ctx.lineWidth = 2;
  const paint = ICON_PAINTERS[id];
  if (paint) paint(ctx);
}

export function renderInventoryStrip(inv, stripEl, onSelect) {
  stripEl.innerHTML = "";
  if (inv.items.length === 0) {
    const note = document.createElement("span");
    note.className = "inventory-empty";
    note.textContent = "Empty pockets. The house is watching what you pick up.";
    stripEl.appendChild(note);
    return;
  }
  for (const id of inv.items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item" + (inv.selected === id ? " selected" : "");
    btn.title = ITEMS[id].blurb;
    const icon = document.createElement("canvas");
    icon.width = 40;
    icon.height = 40;
    drawIcon(icon.getContext("2d"), id);
    btn.appendChild(icon);
    const caption = document.createElement("span");
    caption.className = "item-name";
    caption.textContent = ITEMS[id].name;
    btn.appendChild(caption);
    btn.addEventListener("click", () => onSelect(id));
    stripEl.appendChild(btn);
  }
}
