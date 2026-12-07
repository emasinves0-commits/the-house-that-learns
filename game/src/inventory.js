// inventory.js — the objects Wren carries, drawn as small painted icons so
// the inventory strip reads at a glance in a screenshot.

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
  inv.items = inv.items.filter((i) => i !== id);
  if (inv.selected === id) inv.selected = null;
}

export function hasItem(inv, id) {
  return inv.items.includes(id);
}

function drawIcon(ctx, id) {
  ctx.clearRect(0, 0, 40, 40);
  ctx.lineWidth = 2;
  if (id === "rain-jar" || id === "rain-jar-full") {
    ctx.fillStyle = "#b9d2dc";
    ctx.fillRect(12, 10, 16, 24);
    ctx.fillStyle = "#8fb2c2";
    ctx.fillRect(10, 6, 20, 5);
    if (id === "rain-jar-full") {
      ctx.fillStyle = "#5f93ad";
      ctx.fillRect(13, 17, 14, 16);
    }
  } else if (id === "brass-key") {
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
  } else if (id === "silver-thimble") {
    ctx.fillStyle = "#c8ccd2";
    ctx.beginPath();
    ctx.moveTo(12, 30);
    ctx.quadraticCurveTo(12, 10, 20, 10);
    ctx.quadraticCurveTo(28, 10, 28, 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#8f959e";
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.beginPath();
        ctx.arc(16 + c * 4, 16 + r * 5, 1.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (id === "oil-can") {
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
  } else if (id === "journal-page") {
    ctx.fillStyle = "#efe3c2";
    ctx.fillRect(10, 6, 20, 28);
    ctx.strokeStyle = "#9a8a68";
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(14, 13 + i * 4.6);
      ctx.lineTo(26 - (i % 2) * 4, 13 + i * 4.6);
      ctx.stroke();
    }
  } else if (id === "ember-seed") {
    const g = ctx.createRadialGradient(20, 20, 2, 20, 20, 15);
    g.addColorStop(0, "#ffe9b0");
    g.addColorStop(0.5, "#e07a3f");
    g.addColorStop(1, "rgba(224,122,63,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(20, 20, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a4552e";
    ctx.beginPath();
    ctx.ellipse(20, 21, 5.4, 7.4, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderInventoryStrip(inv, stripEl, onSelect) {
  stripEl.innerHTML = "";
  if (inv.items.length === 0) {
    const span = document.createElement("span");
    span.className = "inventory-empty";
    span.textContent = "Empty pockets. The house is watching what you pick up.";
    stripEl.appendChild(span);
    return;
  }
  for (const id of inv.items) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "item" + (inv.selected === id ? " selected" : "");
    btn.title = ITEMS[id].blurb;
    const c = document.createElement("canvas");
    c.width = 40;
    c.height = 40;
    drawIcon(c.getContext("2d"), id);
    btn.appendChild(c);
    const label = document.createElement("span");
    label.className = "item-name";
    label.textContent = ITEMS[id].name;
    btn.appendChild(label);
    btn.addEventListener("click", () => onSelect(id));
    stripEl.appendChild(btn);
  }
}
