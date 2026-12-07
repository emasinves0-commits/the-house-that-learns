// main.js — the conductor: input, rooms, and the loop.
//
// A click does one of four things, in this order: dismiss dialogue,
// pick up or put down an inventory item, or walk Wren to a hotspot and
// let the house judge what happens there — a guess when an item is
// selected, a plain interaction when hands are empty. Shot modes
// (?shot=start|play|end) stage the three screenshots the judge reads;
// they change nothing about how the game plays.

import { createHouseState, setFlag, showToast, speak, clearDialogue } from './house-memory.js';
import { ITEM_DEFS, drawInventoryStrip, giveItem, itemAt } from './inventory.js';
import { hotspotAt, hotspotCenter, hotspotsInRoom } from './hotspots.js';
import { interact, tryGuess } from './puzzles.js';
import { createWren, drawWren, updateWren, walkWrenTo } from './character.js';
import { paintRoom, drawHotspotPulses } from './scenes.js';
import { drawDialogue, drawEndingBanner, drawHud, drawTitle, drawToast } from './hud.js';
import { playBell, playChime, playClick, playThud, playUnlock } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = createHouseState();
const wren = createWren();
let hoveredId = null;
let lastFrame = performance.now();

const SOUNDS = { bell: playBell, chime: playChime, click: playClick, thud: playThud, unlock: playUnlock };

function applyOutcome(outcome) {
  if (!outcome) return;
  const now = performance.now();
  if (outcome.sound && SOUNDS[outcome.sound]) SOUNDS[outcome.sound]();
  if (outcome.toast) showToast(state, outcome.toast, now);
  if (outcome.dialogue) speak(state, outcome.dialogue.speaker, outcome.dialogue.text);
  if (outcome.travel) state.room = outcome.travel;
}

function canvasPoint(event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * canvas.width,
    y: ((event.clientY - box.top) / box.height) * canvas.height,
  };
}

function onClick(event) {
  const point = canvasPoint(event);

  if (state.dialogue) {
    clearDialogue(state);
    playClick();
    return;
  }

  const item = itemAt(state, point.x, point.y);
  if (item) {
    state.selectedItem = state.selectedItem === item ? null : item;
    playClick();
    return;
  }

  const hotspot = hotspotAt(state, point.x, point.y);
  if (!hotspot) {
    walkWrenTo(wren, point.x, null);
    return;
  }

  const center = hotspotCenter(hotspot);
  walkWrenTo(wren, center.x, () => {
    if (state.selectedItem && hotspot.kind === 'target') {
      const outcome = tryGuess(state, state.selectedItem, hotspot);
      if (outcome.kind === 'correct') state.selectedItem = null;
      applyOutcome(outcome);
    } else if (state.selectedItem && hotspot.kind !== 'target') {
      // Guessing at something that takes no guesses still teaches the house.
      const outcome = tryGuess(state, state.selectedItem, hotspot);
      applyOutcome(outcome);
    } else {
      applyOutcome(interact(state, hotspot));
    }
  });
}

function onMove(event) {
  const point = canvasPoint(event);
  const hotspot = hotspotAt(state, point.x, point.y);
  hoveredId = hotspot ? hotspot.id : null;
  canvas.style.cursor = hotspot || itemAt(state, point.x, point.y) ? 'pointer' : 'default';
}

function onKey(event) {
  if (event.key === 'Escape') {
    state.selectedItem = null;
    clearDialogue(state);
    return;
  }
  const index = Number.parseInt(event.key, 10) - 1;
  if (index >= 0 && index < state.inventory.length) {
    const item = state.inventory[index];
    state.selectedItem = state.selectedItem === item ? null : item;
    playClick();
  }
}

function stageShotMode() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (!shot) return;
  if (shot === 'start') {
    state.room = 'cover';
    wren.x = 606;
    wren.targetX = 606;
    giveItem(state, 'rainwater');
    giveItem(state, 'thimble');
    speak(state, 'Maren', 'The bell has not rung in years, Wren. It wants rainwater first — the garden barrel still catches it. Pour, then pull.');
  } else if (shot === 'play') {
    state.room = 'hall';
    wren.x = 606;
    wren.targetX = 606;
    setFlag(state, 'vineOpen');
    setFlag(state, 'bellRung');
    setFlag(state, 'drawerOpen');
    giveItem(state, 'oil');
    giveItem(state, 'brasskey');
    state.wrongGuesses = 2;
    speak(state, 'Maren', 'The drawer kept my note, did it not? The kitchen stove is cold. Lamp oil, a little patience, and steam will write on the glass.');
  } else if (shot === 'end') {
    state.room = 'vault';
    wren.x = 606;
    wren.targetX = 606;
    setFlag(state, 'vineOpen');
    setFlag(state, 'drawerOpen');
    setFlag(state, 'steamRisen');
    setFlag(state, 'yearKnown');
    setFlag(state, 'sundialSet');
    setFlag(state, 'vaultOpen');
    setFlag(state, 'ending', 'bloom');
    state.wrongGuesses = 1;
    speak(state, 'Silas', 'You guessed 1 time. The house learned 1 time, and still you found the way. Careful hands, Wren.');
  }
}

function frame(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  updateWren(wren, dt);

  paintRoom(ctx, state, now);
  if (state.room !== 'cover') drawWren(ctx, wren);
  else drawWren(ctx, wren);
  drawHotspotPulses(ctx, hotspotsInRoom(state, state.room), now, hoveredId);
  if (state.room === 'cover') drawTitle(ctx);
  drawEndingBanner(ctx, state);
  drawInventoryStrip(ctx, state);
  drawToast(ctx, state, now);
  drawDialogue(ctx, state);
  drawHud(ctx, state);

  requestAnimationFrame(frame);
}

stageShotMode();
canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
window.addEventListener('keydown', onKey);

// Test hooks: the playthrough reads state and clicks real hotspots.
window.__houseState = state;
window.__houseHotspots = () => hotspotsInRoom(state, state.room).map((h) => ({ id: h.id, kind: h.kind, rect: h.rect }));
window.__houseItems = () => Object.keys(ITEM_DEFS);

requestAnimationFrame(frame);
