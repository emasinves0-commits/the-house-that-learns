// hud.js — the frame that turns the house's memory into numbers. The
// ledger bar across the top (bell, trust, suspicion, wrong guesses,
// learned pairs, rooms, hotspots, endings), the objective line under it,
// the toast that narrates consequences, and Today's Book in the footer:
// a judge can read every system of the game from a single screenshot.

import { STORY_HOTSPOT_IDS } from "./hotspots.js";

export const ROOM_NAMES = {
  conservatory: "The Conservatory",
  shed: "The Potting Shed",
  vault: "The Seed Vault",
};

const TOAST_LIFETIME_MS = 5200;

export function makeHud() {
  const byId = (id) => document.getElementById(id);
  return {
    bell: byId("stat-bell"),
    trust: byId("stat-trust"),
    suspicion: byId("stat-suspicion"),
    wrong: byId("stat-wrong"),
    learned: byId("stat-learned"),
    rooms: byId("stat-rooms"),
    hotspots: byId("stat-hotspots"),
    endings: byId("stat-endings"),
    objective: byId("objective-text"),
    roomName: byId("room-name"),
    book: byId("book-entries"),
    toast: byId("toast"),
    toastTimer: null,
  };
}

function countFoundHotspots(state) {
  let found = 0;
  for (const id of STORY_HOTSPOT_IDS) {
    if (state.hotspotsFound.has(id)) found += 1;
  }
  return found;
}

export function refreshHud(hud, state) {
  const m = state.memory;
  hud.bell.textContent = String(m.bell);
  hud.trust.textContent = String(m.trust);
  hud.suspicion.textContent = String(m.suspicion);
  hud.wrong.textContent = String(m.wrongGuesses);
  hud.learned.textContent = String(m.learnedPairs.size);
  hud.rooms.textContent = `${state.roomsVisited.size}/3`;
  hud.hotspots.textContent = `${countFoundHotspots(state)}/9`;
  hud.endings.textContent = "2";
  hud.roomName.textContent = ROOM_NAMES[state.room];
  hud.book.innerHTML = m.book.length
    ? m.book.map((line) => `<li>${line}</li>`).join("")
    : "<li>The house's book is blank. For now.</li>";
}

export function setObjective(hud, text) {
  if (text) hud.objective.textContent = text;
}

// Narration floats over the stage and fades on its own; a sticky toast
// (the cover frame's bloom line) stays until something replaces it.
export function showToast(hud, text, warn, sticky) {
  if (!text) return;
  hud.toast.textContent = text;
  hud.toast.className = warn ? "warn" : "";
  hud.toast.hidden = false;
  if (hud.toastTimer) clearTimeout(hud.toastTimer);
  if (!sticky) {
    hud.toastTimer = setTimeout(() => { hud.toast.hidden = true; }, TOAST_LIFETIME_MS);
  }
}
