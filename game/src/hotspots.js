// hotspots.js — everything clickable, and where it lives.
//
// Each hotspot is a rectangle on the 960x540 canvas plus a kind:
//   'target'  — accepts item guesses (and usually a plain click too);
//   'take'    — a plain click picks something up;
//   'talk'    — a plain click starts dialogue;
//   'travel'  — a plain click walks Wren to another room;
//   'examine' — a plain click reads the room.
// Rectangles are shared with scenes.js, which paints the furniture
// inside them, so what looks usable is exactly what answers a click.

export const HOTSPOTS = [
  // ---- cover: the hall, before the story starts moving ----
  { id: 'cover-maren', room: 'cover', kind: 'talk', label: 'Maren', rect: { x: 630, y: 240, w: 84, h: 190 } },
  { id: 'cover-bell', room: 'cover', kind: 'examine', label: 'the bell', rect: { x: 700, y: 110, w: 96, h: 130 } },
  { id: 'cover-pot', room: 'cover', kind: 'examine', label: 'the plant pot', rect: { x: 110, y: 330, w: 116, h: 112 } },
  { id: 'cover-door', room: 'cover', kind: 'travel', label: 'the front door', rect: { x: 400, y: 210, w: 160, h: 230 }, to: 'hall' },

  // ---- hall ----
  { id: 'bell', room: 'hall', kind: 'target', label: 'the bell', rect: { x: 700, y: 110, w: 96, h: 130 } },
  { id: 'vine', room: 'hall', kind: 'examine', label: 'the moonvine', rect: { x: 770, y: 250, w: 140, h: 190 } },
  { id: 'pot', room: 'hall', kind: 'target', label: 'the plant pot', rect: { x: 110, y: 330, w: 116, h: 112 } },
  { id: 'thimble-desk', room: 'hall', kind: 'take', label: 'the thimble', rect: { x: 330, y: 290, w: 84, h: 56 }, item: 'thimble' },
  { id: 'drawer', room: 'hall', kind: 'target', label: 'the drawer', rect: { x: 300, y: 352, w: 176, h: 84 } },
  { id: 'maren', room: 'hall', kind: 'talk', label: 'Maren', rect: { x: 630, y: 240, w: 84, h: 190 } },
  { id: 'door-kitchen', room: 'hall', kind: 'travel', label: 'the kitchen door', rect: { x: 24, y: 180, w: 66, h: 210 }, to: 'kitchen' },
  { id: 'door-garden', room: 'hall', kind: 'travel', label: 'the garden door', rect: { x: 872, y: 180, w: 66, h: 210 }, to: 'garden' },

  // ---- kitchen ----
  { id: 'stove', room: 'kitchen', kind: 'target', label: 'the stove', rect: { x: 380, y: 250, w: 190, h: 170 } },
  { id: 'oil-shelf', room: 'kitchen', kind: 'take', label: 'the lamp oil', rect: { x: 640, y: 170, w: 92, h: 84 }, item: 'oil' },
  { id: 'window', room: 'kitchen', kind: 'examine', label: 'the window', rect: { x: 110, y: 110, w: 190, h: 150 } },
  { id: 'kettle', room: 'kitchen', kind: 'examine', label: 'the kettle', rect: { x: 640, y: 320, w: 90, h: 90 } },
  { id: 'door-hall-k', room: 'kitchen', kind: 'travel', label: 'the hall door', rect: { x: 872, y: 180, w: 66, h: 210 }, to: 'hall' },

  // ---- garden ----
  { id: 'barrel', room: 'garden', kind: 'take', label: 'the rain barrel', rect: { x: 130, y: 290, w: 116, h: 130 }, item: 'rainwater' },
  { id: 'sundial', room: 'garden', kind: 'target', label: 'the sundial', rect: { x: 420, y: 230, w: 150, h: 180 } },
  { id: 'path-vault', room: 'garden', kind: 'travel', label: 'the vault path', rect: { x: 790, y: 290, w: 130, h: 130 }, to: 'vault' },
  { id: 'door-hall-g', room: 'garden', kind: 'travel', label: 'the hall door', rect: { x: 24, y: 180, w: 66, h: 210 }, to: 'hall' },

  // ---- vault ----
  { id: 'vaultdoor', room: 'vault', kind: 'target', label: 'the vault door', rect: { x: 380, y: 170, w: 200, h: 250 } },
  { id: 'walkaway', room: 'vault', kind: 'examine', label: 'the way back', rect: { x: 70, y: 350, w: 150, h: 90 } },
];

// A hotspot answers clicks only while it makes sense: the thimble leaves
// the desk once taken, the vault path is a wall of thorns until the
// sundial turns, and the barrel has nothing to give while you carry a jar.
export function hotspotVisible(state, hotspot) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'thimble-desk':
      return !state.inventory.includes('thimble') && !f.drawerOpen;
    case 'oil-shelf':
      return !state.inventory.includes('oil') && !f.steamRisen;
    case 'barrel':
      return !state.inventory.includes('rainwater');
    case 'path-vault':
      return true; // always clickable; puzzles.js decides if it is open
    case 'walkaway':
      return !f.vaultOpen;
    default:
      return true;
  }
}

export function hotspotsInRoom(state, room) {
  return HOTSPOTS.filter((h) => h.room === room && hotspotVisible(state, h));
}

export function hotspotAt(state, x, y) {
  const candidates = hotspotsInRoom(state, state.room);
  for (let i = candidates.length - 1; i >= 0; i -= 1) {
    const r = candidates[i].rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return candidates[i];
  }
  return null;
}

export function hotspotCenter(hotspot) {
  return {
    x: hotspot.rect.x + hotspot.rect.w / 2,
    y: hotspot.rect.y + hotspot.rect.h / 2,
  };
}
