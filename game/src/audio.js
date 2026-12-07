// audio.js — every sound in the house is synthesised on the spot with
// WebAudio: the garden bell's three partials, splashes, steam, the thunk
// of a wrong guess. No audio files ship with the game, and a sound that
// fails must never take the game down with it.

let sharedCtx = null;

function audioContext() {
  if (!sharedCtx) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    sharedCtx = new Ctor();
  }
  if (sharedCtx.state === "suspended") sharedCtx.resume();
  return sharedCtx;
}

function ringTone(freq, seconds, wave, level, slideTo) {
  const ac = audioContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + seconds);
  gain.gain.setValueAtTime(level, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + seconds);
}

function hushNoise(seconds, cutoffHz, level) {
  const ac = audioContext();
  if (!ac) return;
  const frames = Math.floor(ac.sampleRate * seconds);
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) samples[i] = Math.random() * 2 - 1;
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = cutoffHz;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(level, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
  source.connect(filter).connect(gain).connect(ac.destination);
  source.start();
}

const SOUND_BOOK = {
  bell() {
    ringTone(523.25, 1.6, "sine", 0.22);
    ringTone(784.9, 1.1, "sine", 0.10);
    ringTone(1046.5, 0.7, "sine", 0.05);
  },
  chime() {
    ringTone(659.3, 0.5, "sine", 0.16);
    setTimeout(() => ringTone(880, 0.6, "sine", 0.12), 90);
  },
  pickup() {
    ringTone(440, 0.18, "triangle", 0.16, 660);
  },
  splash() {
    hushNoise(0.45, 900, 0.20);
  },
  thunk() {
    ringTone(110, 0.22, "sine", 0.25, 70);
  },
  squeak() {
    ringTone(900, 0.28, "sawtooth", 0.05, 1400);
  },
  steam() {
    hushNoise(0.9, 2400, 0.12);
  },
  unlock() {
    ringTone(320, 0.12, "square", 0.08);
    setTimeout(() => ringTone(520, 0.2, "square", 0.08), 110);
    setTimeout(() => ringTone(659.3, 0.4, "sine", 0.14), 220);
  },
  door() {
    ringTone(180, 0.3, "triangle", 0.14, 120);
  },
  clunk() {
    ringTone(140, 0.18, "square", 0.12, 90);
  },
  talk() {
    ringTone(392, 0.14, "sine", 0.08);
  },
  step() {
    hushNoise(0.05, 500, 0.05);
  },
};

export function playSound(name) {
  const play = SOUND_BOOK[name];
  if (!play) return;
  try {
    play();
  } catch (err) {
    // Decoration only — silence beats a crash.
  }
}
