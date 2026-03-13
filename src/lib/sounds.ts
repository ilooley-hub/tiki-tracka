let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!audioCtx) audioCtx = new AudioContext();
  return audioCtx;
}

function playTone(freq: number, duration: number, type: OscillatorType, volume = 0.3, ramp?: "up" | "down") {
  try {
    const ctx = getCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    if (ramp === "down") {
      gain.gain.setValueAtTime(volume, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    } else if (ramp === "up") {
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + duration * 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    }
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch { /* silent */ }
}

// Stadium whistle-like correct sound
export function playCorrectSound() {
  playTone(880, 0.1, "sine", 0.2);
  setTimeout(() => playTone(1100, 0.1, "sine", 0.2), 100);
  setTimeout(() => playTone(1320, 0.2, "sine", 0.25, "down"), 200);
}

// Referee whistle wrong sound
export function playWrongSound() {
  playTone(200, 0.15, "square", 0.15);
  setTimeout(() => playTone(150, 0.3, "square", 0.12, "down"), 150);
}

export function playTimeoutSound() {
  playTone(400, 0.15, "sawtooth", 0.15, "down");
  setTimeout(() => playTone(300, 0.15, "sawtooth", 0.12, "down"), 150);
  setTimeout(() => playTone(200, 0.3, "sawtooth", 0.1, "down"), 300);
}
