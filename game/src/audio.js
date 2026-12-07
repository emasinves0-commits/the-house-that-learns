// audio.js — small generated sounds: a bell, chimes, splashes and thunks,
// synthesized with WebAudio so the game ships no audio files at all.

let ctx = null;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gainValue, slideTo) {
  const ac = ensureContext();
  if (!ac) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  gain.gain.setValueAtTime(gainValue, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

function noiseBurst(dur, filterFreq, gainValue) {
  const ac = ensureContext();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(gainValue, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start();
}

export function playSound(name) {
  try {
    switch (name) {
      case "bell":
        tone(523.25, 1.6, "sine", 0.22);
        tone(784.9, 1.1, "sine", 0.10);
        tone(1046.5, 0.7, "sine", 0.05);
        break;
      case "chime":
        tone(659.3, 0.5, "sine", 0.16);
        setTimeout(() => tone(880, 0.6, "sine", 0.12), 90);
        break;
      case "pickup":
        tone(440, 0.18, "triangle", 0.16, 660);
        break;
      case "splash":
        noiseBurst(0.45, 900, 0.20);
        break;
      case "thunk":
        tone(110, 0.22, "sine", 0.25, 70);
        break;
      case "squeak":
        tone(900, 0.28, "sawtooth", 0.05, 1400);
        break;
      case "steam":
        noiseBurst(0.9, 2400, 0.12);
        break;
      case "unlock":
        tone(320, 0.12, "square", 0.08);
        setTimeout(() => tone(520, 0.2, "square", 0.08), 110);
        setTimeout(() => tone(659.3, 0.4, "sine", 0.14), 220);
        break;
      case "door":
        tone(180, 0.3, "triangle", 0.14, 120);
        break;
      case "clunk":
        tone(140, 0.18, "square", 0.12, 90);
        break;
      case "talk":
        tone(392, 0.14, "sine", 0.08);
        break;
      case "step":
        noiseBurst(0.05, 500, 0.05);
        break;
      default:
        break;
    }
  } catch (err) {
    // Sound is decoration; never let it break the game.
  }
}
