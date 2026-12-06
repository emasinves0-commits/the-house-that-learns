// hotspots.js — the nine story hotspots of Halloway House (plus doors and
// scenery), with the rectangles the cursor answers to and where Wren stands
// to use each one.

export const STORY_HOTSPOT_IDS = [
  "moonvine", "rain-barrel", "garden-bell", "watering-can",
  "maren", "drawer", "valve", "sundial", "vault-door",
];

export const HOTSPOTS = {
  conservatory: [
    { id: "moonvine", name: "Moonvine", rect: [920, 170, 1052, 452], standX: 880 },
    { id: "rain-barrel", name: "Rain Barrel", rect: [462, 366, 548, 452], standX: 430 },
    { id: "garden-bell", name: "Garden Bell", rect: [596, 288, 668, 452], standX: 580 },
    { id: "watering-can", name: "Watering Can", rect: [782, 396, 862, 452], standX: 750 },
    { id: "maren", name: "Maren Cobb", rect: [238, 292, 302, 452], standX: 330, npc: true },
    { id: "door-shed", name: "Door to the Potting Shed", rect: [62, 312, 148, 452], standX: 180, door: "shed" },
  ],
  shed: [
    { id: "drawer", name: "Ada's Drawer", rect: [630, 348, 810, 412], standX: 720 },
    { id: "valve", name: "Rusty Boiler Valve", rect: [1000, 292, 1124, 420], standX: 960 },
    { id: "door-vault", name: "Seed Vault Door", rect: [296, 294, 396, 452], standX: 420, door: "vault" },
    { id: "door-conservatory", name: "Door to the Conservatory", rect: [1146, 312, 1232, 452], standX: 1120, door: "conservatory" },
  ],
  vault: [
    { id: "sundial", name: "Sundial", rect: [184, 332, 318, 452], standX: 340 },
    { id: "vault-door", name: "The Seed Vault", rect: [676, 146, 984, 452], standX: 700 },
    { id: "portrait", name: "Portrait of Ada Halloway", rect: [448, 92, 584, 282], standX: 516 },
    { id: "door-shed-back", name: "Door to the Potting Shed", rect: [62, 312, 148, 452], standX: 180, door: "shed" },
  ],
};

export function hotspotAt(room, x, y) {
  const list = HOTSPOTS[room] || [];
  for (const h of list) {
    const [x1, y1, x2, y2] = h.rect;
    if (x >= x1 && x <= x2 && y >= y1 && y <= y2) return h;
  }
  return null;
}

export function cursorLabelFor(verb, hotspot, selectedItemName) {
  if (!hotspot) return null;
  if (selectedItemName) return `Use ${selectedItemName} on ${hotspot.name}`;
  const verbWord = { look: "Look at", use: "Use", talk: "Talk to", take: "Take" }[verb];
  if (hotspot.door) return verb === "use" ? `Go through ${hotspot.name}` : `${verbWord} ${hotspot.name}`;
  if (hotspot.npc) return verb === "talk" || verb === "use" ? `Talk to ${hotspot.name}` : `${verbWord} ${hotspot.name}`;
  return `${verbWord} ${hotspot.name}`;
}
