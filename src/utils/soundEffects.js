// Zero-external-MP3 Web Audio API sound engine for DilSeLink

let audioCtx = null;
let isMuted = false;
let ambientTimer = null;
let chordStep = 0;
const listeners = new Set();

function notify() {
  listeners.forEach((cb) => cb(isMuted));
}

export function subscribeSoundState(cb) {
  listeners.add(cb);
  cb(isMuted);
  return () => listeners.delete(cb);
}

export function getSoundMuted() {
  return isMuted;
}

function getContext() {
  if (typeof window === 'undefined') return null;
  try {
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      audioCtx = new AudioCtx();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export function unlockAudio() {
  try {
    const ctx = getContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore audio context restrictions
  }
}

export function toggleSoundMute() {
  isMuted = !isMuted;
  if (isMuted) {
    stopAmbientMelody();
  } else {
    unlockAudio();
    startAmbientMelody();
  }
  notify();
  return isMuted;
}

export function setSoundMuted(muted) {
  isMuted = Boolean(muted);
  if (isMuted) {
    stopAmbientMelody();
  }
  notify();
}

function playTone({
  freq = 440,
  duration = 0.25,
  type = 'sine',
  gain = 0.08,
  delay = 0,
  endFreq = null,
}) {
  if (isMuted) return;
  const ctx = getContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), now + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.03);
  } catch {
    // Ignore tone scheduling errors if context is suspended or closed
  }
}

// Warm music-box / felt-piano arpeggio chord progression
const MELODY_CHORDS = [
  [523.25, 659.25, 783.99, 987.77], // Cmaj7
  [440.0, 523.25, 659.25, 783.99],  // Am7
  [349.23, 440.0, 523.25, 659.25],  // Fmaj7
  [392.0, 493.88, 587.33, 783.99],  // G6
];

export function startAmbientMelody() {
  if (isMuted || ambientTimer) return;
  const ctx = getContext();
  if (!ctx) return;

  const playStep = () => {
    if (isMuted) return;
    const chord = MELODY_CHORDS[Math.floor(chordStep / 4) % MELODY_CHORDS.length];
    const note = chord[chordStep % 4];
    playTone({
      freq: note,
      duration: 1.15,
      type: 'triangle',
      gain: 0.028,
    });
    chordStep += 1;
  };

  playStep();
  ambientTimer = setInterval(playStep, 680);
}

export function stopAmbientMelody() {
  if (ambientTimer) {
    clearInterval(ambientTimer);
    ambientTimer = null;
  }
}

// Tactile UI & game micro-SFX
export function playPinTap() {
  playTone({ freq: 620, endFreq: 740, duration: 0.06, type: 'sine', gain: 0.05 });
}

export function playPinError() {
  playTone({ freq: 210, endFreq: 150, duration: 0.16, type: 'sawtooth', gain: 0.04 });
  playTone({ freq: 185, endFreq: 130, duration: 0.16, type: 'sawtooth', gain: 0.04, delay: 0.12 });
}

export function playBowDraw() {
  playTone({ freq: 190, endFreq: 260, duration: 0.12, type: 'triangle', gain: 0.045 });
}

export function playArrowWhoosh() {
  playTone({ freq: 780, endFreq: 240, duration: 0.22, type: 'sine', gain: 0.06 });
}

export function playBalloonPop() {
  playTone({ freq: 340, endFreq: 90, duration: 0.09, type: 'triangle', gain: 0.11 });
  playTone({ freq: 880, endFreq: 1200, duration: 0.06, type: 'sine', gain: 0.04, delay: 0.02 });
}

export function playDoorKnock(knockNum = 1) {
  const base = 135 + knockNum * 12;
  playTone({ freq: base, endFreq: 68, duration: 0.11, type: 'triangle', gain: 0.14 });
}

export function playWaxSealBreak() {
  playTone({ freq: 290, endFreq: 520, duration: 0.14, type: 'triangle', gain: 0.07 });
  playTone({ freq: 659.25, duration: 0.35, type: 'sine', gain: 0.06, delay: 0.09 });
  playTone({ freq: 880, duration: 0.45, type: 'sine', gain: 0.05, delay: 0.18 });
}

export function playTileSlide() {
  playTone({ freq: 440, endFreq: 510, duration: 0.055, type: 'sine', gain: 0.045 });
}

export function playCelebrationChime() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone({
      freq: n,
      duration: 0.48,
      type: 'triangle',
      gain: 0.065,
      delay: i * 0.09,
    });
  });
}
