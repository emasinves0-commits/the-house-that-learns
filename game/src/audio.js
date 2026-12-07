// audio.js — three small tones, made with WebAudio, no files.
//
// The bell is a low struck partial stack, a wrong guess is a soft thud,
// and a correct guess gets a two-note chime. The context is created on
// the first click (browsers insist) and every call is a safe no-op when
// audio is unavailable, so the game never breaks for want of sound.

let context = null;

function ensureContext() {
  if (context) return context;
  try {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  } catch {
    context = null;
  }
  return context;
}

function tone(freq, startOffset, duration, gainValue, type = 'sine') {
  const ctx = ensureContext();
  if (!ctx) return;
  const t0 = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(gainValue, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration);
}

export function playClick() {
  tone(620, 0, 0.06, 0.05, 'triangle');
}

export function playBell() {
  tone(196, 0, 1.6, 0.22);
  tone(392, 0, 1.1, 0.1);
  tone(587, 0.02, 0.7, 0.05);
}

export function playThud() {
  tone(92, 0, 0.22, 0.16, 'sine');
  tone(64, 0, 0.3, 0.1, 'sine');
}

export function playChime() {
  tone(523, 0, 0.35, 0.09, 'triangle');
  tone(784, 0.09, 0.5, 0.09, 'triangle');
}

export function playUnlock() {
  tone(330, 0, 0.12, 0.08, 'square');
  tone(495, 0.08, 0.2, 0.06, 'triangle');
}
