import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Flame, Mic, RotateCcw, Sparkles } from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import BowArrowStage from '../../components/reveal/BowArrowStage.jsx';
import HeartTreeStage from '../../components/reveal/HeartTreeStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { CAKE_FLAVORS } from './BirthdayBuilder.jsx';
import { GENERATED_IMAGES } from '../../data/occasions.js';
import {
  playBalloonPop,
  playCelebrationChime,
  playDoorKnock,
  playPinTap,
  unlockAudio,
} from '../../utils/soundEffects.js';

const BALLOON_PALETTES = [
  { id: 'b3d0', hi: '#ffe4e6', mid: '#fb7185', deep: '#be123c' },
  { id: 'b3d1', hi: '#fef3c7', mid: '#fbbf24', deep: '#b45309' },
  { id: 'b3d2', hi: '#fdf2f8', mid: '#f472b6', deep: '#9d174d' },
  { id: 'b3d3', hi: '#fff7ed', mid: '#fb923c', deep: '#c2410c' },
  { id: 'b3d4', hi: '#fce7f3', mid: '#f43f5e', deep: '#881337' },
];

function CakeBakingStage({ gift, onComplete }) {
  const flavor =
    CAKE_FLAVORS.find((f) => f.id === gift?.cakeFlavor) || CAKE_FLAVORS[0];
  const age = gift?.turningAge || '21';
  const frostingMsg = gift?.frostingMessage || `Happy ${age}, ${gift?.theirName}!`;

  const [step, setStep] = useState(0); // 0=idle, 1=3 tiers stacking, 2=glossy white icing dripping, 3=striped candle lit, 4=blown out
  const [micListening, setMicListening] = useState(false);
  const [micNote, setMicNote] = useState('');
  const canvasRef = useRef(null);
  const cleanupMicRef = useRef(null);
  const confettiRafRef = useRef(null);
  const bakeTimersRef = useRef([]);

  const burstConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = ['#f43f5e', '#fbbf24', '#f472b6', '#ffe4e6', '#ffffff'];
    const particles = Array.from({ length: 78 }, () => ({
      x: w / 2 + (Math.random() - 0.5) * 60,
      y: h * 0.42,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 8 - 2.5,
      size: Math.random() * 6 + 4,
      color: palette[Math.floor(Math.random() * palette.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1,
    }));

    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.rot += p.vrot;
        p.life -= 0.012;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (alive) confettiRafRef.current = requestAnimationFrame(tick);
    };
    confettiRafRef.current = requestAnimationFrame(tick);
  };

  const handleBakeAndDrip = () => {
    unlockAudio();
    playPinTap();
    setStep(1);
    bakeTimersRef.current.push(
      setTimeout(() => {
        playPinTap();
        setStep(2);
      }, 720)
    );
  };

  const handleBlowOut = () => {
    if (step !== 3) return;
    unlockAudio();
    setStep(4);
    setMicListening(false);
    if (cleanupMicRef.current) {
      cleanupMicRef.current();
      cleanupMicRef.current = null;
    }
    playCelebrationChime();
    burstConfetti();
  };

  const handleMicListen = async () => {
    unlockAudio();
    setMicNote('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNote('Tap the flame to blow it out!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicListening(true);

      let stopped = false;
      const check = () => {
        if (stopped) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((a, b) => a + b, 0) / data.length;
        if (avg > 42) {
          handleBlowOut();
          return;
        }
        requestAnimationFrame(check);
      };
      requestAnimationFrame(check);

      cleanupMicRef.current = () => {
        stopped = true;
        stream.getTracks().forEach((t) => t.stop());
        if (ctx.state !== 'closed') ctx.close().catch(() => {});
      };
    } catch {
      setMicNote('Mic unavailable — tap the candle flame instead!');
    }
  };

  useEffect(() => {
    return () => {
      bakeTimersRef.current.forEach((t) => clearTimeout(t));
      if (cleanupMicRef.current) cleanupMicRef.current();
      if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    };
  }, []);

  return (
    <RevealAtmosphere variant="plum-bokeh" withConfetti>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-30"
      />

      <div className="w-full max-w-lg mx-auto text-center space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
            {flavor.name} Celebration Cake
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
            {step === 0
              ? `Bake & stack for ${gift?.theirName}?`
              : step === 1
              ? 'Stacking 3 pastel tiers…'
              : step === 2
              ? 'Glossy white icing dripped — light the candle!'
              : step === 3
              ? 'Make a wish — tap to blow ✨'
              : 'Wish sent to the stars ✨'}
          </h2>
          <p className="text-xs sm:text-sm text-[#e4d5e3]">{frostingMsg}</p>
        </div>

        {/* Full-Stage Pastel 3-Tier Cake on Crisp White Pedestal Cake Stand */}
        <div className="mx-auto w-72 sm:w-80 h-64 flex items-end justify-center">
          <svg viewBox="0 0 280 245" className="w-full h-full overflow-visible" fill="none">
            <defs>
              <linearGradient id="cakeStandGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="50%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#cbd5e1" />
              </linearGradient>
              <linearGradient id="glossIcingGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#fce7f3" />
              </linearGradient>
            </defs>

            {/* White Pedestal Cake Stand */}
            <ellipse cx="140" cy="232" rx="54" ry="8" fill="rgba(0,0,0,0.35)" />
            <path d="M126 205 L120 228 L160 228 L154 205 Z" fill="url(#cakeStandGrad)" />
            <ellipse cx="140" cy="229" rx="44" ry="6" fill="#ffffff" />
            <ellipse cx="140" cy="204" rx="106" ry="12" fill="url(#cakeStandGrad)" />
            <ellipse cx="140" cy="201" rx="102" ry="9" fill="#ffffff" />

            {/* Layer 1 (Bottom Tier): Pastel Pink Sponge */}
            {step >= 1 && (
              <motion.g
                initial={{ y: -90, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 185, damping: 16 }}
              >
                <rect x="50" y="158" width="180" height="42" rx="10" fill="#fbcfe8" stroke="#f9a8d4" strokeWidth="1.5" />
                <rect x="52" y="158" width="176" height="8" rx="4" fill="#fff1f2" />
                <text
                  x="140"
                  y="187"
                  textAnchor="middle"
                  fill="#9f1239"
                  fontSize="20"
                  fontWeight="700"
                  fontFamily="Playfair Display, serif"
                >
                  {age}
                </text>
              </motion.g>
            )}

            {/* Layer 2 (Middle Tier): Soft Cream Sponge */}
            {step >= 1 && (
              <motion.g
                initial={{ y: -110, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 185, damping: 16, delay: 0.16 }}
              >
                <rect x="68" y="122" width="144" height="36" rx="9" fill="#fff1f2" stroke="#fecdd3" strokeWidth="1.5" />
                <rect x="70" y="122" width="140" height="7" rx="3.5" fill="#ffffff" />
              </motion.g>
            )}

            {/* Layer 3 (Top Tier): Warm Rose-Pink Sponge */}
            {step >= 1 && (
              <motion.g
                initial={{ y: -130, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 185, damping: 16, delay: 0.32 }}
              >
                <rect x="86" y="88" width="108" height="34" rx="9" fill="#f9a8d4" stroke="#f472b6" strokeWidth="1.5" />
              </motion.g>
            )}

            {/* Thick Glossy White Icing Dripping Over Top Edge */}
            {step >= 2 && (
              <motion.g
                initial={{ scaleY: 0, opacity: 0 }}
                animate={{ scaleY: 1, opacity: 1 }}
                transition={{ duration: 0.48, ease: 'easeOut' }}
                style={{ originX: '140px', originY: '84px' }}
              >
                <path
                  d="M84 91 C84 81, 196 81, 196 91 L196 105 C188 117, 180 99, 171 112 C162 124, 152 99, 141 115 C130 128, 121 99, 110 113 C101 124, 92 101, 84 107 Z"
                  fill="url(#glossIcingGrad)"
                />
                {/* Glossy highlight sheen */}
                <path d="M96 87 Q140 83, 184 87" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.9" />
                {/* Sprinkles */}
                <circle cx="108" cy="94" r="2.6" fill="#f43f5e" />
                <circle cx="132" cy="92" r="2.6" fill="#fbbf24" />
                <circle cx="154" cy="96" r="2.6" fill="#ec4899" />
                <circle cx="174" cy="92" r="2.6" fill="#38bdf8" />
              </motion.g>
            )}

            {/* Tall Striped Candle + Warm Flickering Halo */}
            {step >= 2 && (
              <g>
                <rect x="134" y="42" width="12" height="44" rx="4" fill="#fffdf9" stroke="#fecdd3" strokeWidth="1" />
                <path
                  d="M134 51 L146 46 M134 61 L146 56 M134 71 L146 66 M134 81 L146 76"
                  stroke="#e11d48"
                  strokeWidth="3"
                />
                <line x1="140" y1="34" x2="140" y2="42" stroke="#cbd5e1" strokeWidth="2.2" />

                {step === 3 && (
                  <g onClick={handleBlowOut} className="cursor-pointer">
                    <motion.ellipse
                      cx="140"
                      cy="20"
                      rx="22"
                      ry="26"
                      fill="rgba(251,191,36,0.34)"
                      animate={{ scale: [1, 1.24, 0.96, 1] }}
                      transition={{ duration: 1.05, repeat: Infinity }}
                    />
                    {[0, 45, 90, 135].map((deg) => (
                      <motion.line
                        key={deg}
                        x1="140"
                        y1="20"
                        x2={140 + Math.cos((deg * Math.PI) / 180) * 21}
                        y2={20 + Math.sin((deg * Math.PI) / 180) * 21}
                        stroke="#fde047"
                        strokeWidth="1.6"
                        animate={{ opacity: [0.35, 1, 0.35] }}
                        transition={{ duration: 0.7, repeat: Infinity, delay: deg * 0.002 }}
                      />
                    ))}
                    <motion.path
                      d="M140 3 C149 16, 151 27, 140 36 C129 27, 131 16, 140 3 Z"
                      fill="#f59e0b"
                      animate={{ scaleY: [1, 1.12, 0.94, 1], rotate: [-2, 3, -2] }}
                      transition={{ duration: 0.72, repeat: Infinity }}
                      style={{ originX: '140px', originY: '36px' }}
                    />
                    <path d="M140 14 C144 21, 145 29, 140 34 C135 29, 136 21, 140 14 Z" fill="#fef08a" />
                  </g>
                )}

                {step === 4 && (
                  <motion.path
                    initial={{ opacity: 0.85, y: 0 }}
                    animate={{ opacity: 0, y: -26 }}
                    transition={{ duration: 1.4 }}
                    d="M140 34 C134 24, 147 16, 138 6"
                    stroke="#e2e8f0"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                )}
              </g>
            )}
          </svg>
        </div>

        {/* Golden Cursive "Happy Birthday" Below Cake Stand */}
        <p
          className="font-handwritten text-4xl sm:text-5xl text-[#fde68a] tracking-wide"
          style={{ textShadow: '0 0 18px rgba(251, 191, 36, 0.45)' }}
        >
          Happy Birthday
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          {step === 0 && (
            <button
              type="button"
              onClick={handleBakeAndDrip}
              className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Stack cake &amp; drip icing</span>
            </button>
          )}

          {step === 2 && (
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                playPinTap();
                setStep(3);
              }}
              className="min-h-[48px] px-7 py-3 rounded-full bg-amber-400 hover:bg-amber-300 text-[#190e1a] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              <span>Light birthday candle</span>
            </button>
          )}

          {step === 3 && (
            <>
              <button
                type="button"
                onClick={handleBlowOut}
                className="min-h-[48px] px-6 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>Make a wish — tap to blow</span>
              </button>
              <button
                type="button"
                onClick={handleMicListen}
                className="min-h-[48px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{micListening ? 'Listening…' : 'Blow via mic'}</span>
              </button>
            </>
          )}

          {step === 4 && (
            <button
              type="button"
              onClick={onComplete}
              className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl"
            >
              <span>Pop birthday balloons</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {micNote && <p className="text-xs text-amber-200">{micNote}</p>}
      </div>
    </RevealAtmosphere>
  );
}

function BalloonPopStage({ gift, onComplete }) {
  const notes =
    Array.isArray(gift?.balloonNotes) && gift.balloonNotes.length >= 5
      ? gift.balloonNotes.slice(0, 5)
      : [
          'May this year bring unlimited chai & midnight laughs ✨',
          'Never change your warm energy!',
          'You deserve every good thing coming your way.',
          'Here is to more late-night talks.',
          'Happy Birthday from the bottom of my heart!',
        ];

  const photos =
    Array.isArray(gift?.photos) && gift.photos.length > 0
      ? gift.photos
      : [{ url: GENERATED_IMAGES.birthday, caption: 'Happy Birthday!' }];

  const [poppedIndices, setPoppedIndices] = useState([]);
  const [activeReveal, setActiveReveal] = useState(null);

  const handlePop = (idx) => {
    if (!poppedIndices.includes(idx)) {
      playBalloonPop();
      setPoppedIndices((prev) => [...prev, idx]);
    } else {
      playPinTap();
    }
    const photo = photos[idx % photos.length];
    setActiveReveal({
      idx,
      note: notes[idx],
      photo,
    });
  };

  const allPopped = poppedIndices.length >= 5;

  return (
    <RevealAtmosphere variant="plum-bokeh" withConfetti>
      <div className="w-full max-w-xl mx-auto text-center space-y-6">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
            Balloon Surprises
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
            Pop all 5 balloons to reveal notes
          </h2>
          <p className="text-xs sm:text-sm text-[#e4d5e3] tabular-nums">
            {poppedIndices.length} of 5 balloons popped
          </p>
        </div>

        <div className="flex items-end justify-center gap-2.5 sm:gap-6 min-h-[140px]">
          {notes.map((_, idx) => {
            const isPopped = poppedIndices.includes(idx);
            const pal = BALLOON_PALETTES[idx % BALLOON_PALETTES.length];
            return (
              <div key={idx} className="flex flex-col items-center">
                {!isPopped ? (
                  <motion.button
                    type="button"
                    onClick={() => handlePop(idx)}
                    animate={{ y: [0, -10, 0] }}
                    transition={{
                      duration: 2.3 + idx * 0.25,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    whileTap={{ scale: 1.2 }}
                    aria-label={`Pop balloon ${idx + 1}`}
                    className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-full"
                  >
                    <svg viewBox="0 0 60 104" className="w-13 sm:w-16 h-26" fill="none">
                      <defs>
                        <radialGradient id={pal.id} cx="32%" cy="28%" r="72%">
                          <stop offset="0%" stopColor={pal.hi} />
                          <stop offset="40%" stopColor={pal.mid} />
                          <stop offset="100%" stopColor={pal.deep} />
                        </radialGradient>
                      </defs>
                      <ellipse cx="30" cy="32" rx="23" ry="29" fill={`url(#${pal.id})`} />
                      <ellipse
                        cx="21"
                        cy="21"
                        rx="5"
                        ry="10"
                        transform="rotate(-20 21 21)"
                        fill="rgba(255,255,255,0.58)"
                      />
                      <polygon points="30,61 25,67 35,67" fill={pal.deep} />
                      <path
                        d="M30 67 Q24 79, 31 90 Q35 96, 29 102"
                        stroke="#fde68a"
                        strokeWidth="1.5"
                        opacity="0.7"
                      />
                    </svg>
                  </motion.button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handlePop(idx)}
                    className="w-13 sm:w-15 h-24 flex items-center justify-center text-xs font-semibold text-amber-200 bg-white/10 hover:bg-white/15 rounded-2xl border border-dashed border-amber-300/45 cursor-pointer backdrop-blur-xs"
                  >
                    Popped!
                  </button>
                )}
              </div>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {activeReveal && (
            <motion.div
              key={activeReveal.idx}
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              className="rounded-3xl bg-[#fffdf7]/95 text-[#1c1619] border border-[#f3d0df] p-5 flex flex-col sm:flex-row items-center gap-4 text-left shadow-2xl"
            >
              <div className="w-24 h-24 rounded-xl bg-white p-1.5 border border-[#e6d6c6] shadow-xs shrink-0 rotate-[-2deg]">
                <div className="w-full h-full aspect-square rounded-lg overflow-hidden">
                  <img
                    src={activeReveal.photo.url}
                    alt={activeReveal.photo.caption || 'Memory'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#be123c]">
                  Balloon {activeReveal.idx + 1} Note
                </p>
                <p className="font-handwritten text-2xl sm:text-3xl text-[#1c1619] leading-snug">
                  “{activeReveal.note}”
                </p>
                {activeReveal.photo.caption && (
                  <p className="text-xs text-[#6f5e63]">{activeReveal.photo.caption}</p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {(allPopped || poppedIndices.length >= 3) && (
          <button
            type="button"
            onClick={onComplete}
            className={`min-h-[48px] px-7 py-3 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl ${
              allPopped
                ? 'bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white'
                : 'bg-white/15 hover:bg-white/20 border border-white/25 text-white'
            }`}
          >
            <span>Open your gold-sealed letter</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </RevealAtmosphere>
  );
}

function TinyDoorCatFinale({ gift, onReplay, onCreateOwn }) {
  const [doorOpen, setDoorOpen] = useState(false);
  const canvasRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const launchConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#f43f5e', '#fbbf24', '#ec4899', '#ffe4e6', '#ffffff'];
    const parts = Array.from({ length: 64 }, () => ({
      x: w / 2,
      y: h * 0.45,
      vx: (Math.random() - 0.5) * 9,
      vy: -Math.random() * 8 - 2,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      life: 1,
    }));

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      parts.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rot += p.vr;
        p.life -= 0.013;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (alive) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 rounded-3xl bg-[#fff7ed] text-[#1c1619] border-2 border-[#e5d0ba] shadow-2xl relative overflow-hidden"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-30"
      />

      {/* Warm Wainscot Baseboard Wall Setting */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-[#eedcc8] to-[#dec5a8] border-t-4 border-[#c9ab88] pointer-events-none"
      />

      <div className="relative z-10 p-6 sm:p-8 text-center">
        {!doorOpen ? (
          <div className="space-y-4">
            <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#9a4d04]">
              One Tiny Knock Left
            </p>
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#1c1619]">
              Someone is waiting behind the miniature door…
            </h3>

            {/* Arched Miniature Wooden Door in Baseboard Trim Frame */}
            <div className="mx-auto w-44 pt-2 pb-1 px-2.5 bg-[#b8895a] rounded-t-[5.5rem] rounded-b-sm shadow-lg border-2 border-[#7c5230]">
              <button
                type="button"
                onClick={() => {
                  playDoorKnock(1);
                  setDoorOpen(true);
                  setTimeout(() => {
                    playCelebrationChime();
                    launchConfetti();
                  }, 240);
                }}
                aria-label="Open miniature wooden door"
                className="relative w-full h-52 rounded-t-[5rem] bg-[#1e120a] overflow-hidden cursor-pointer block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48]"
              >
                <div className="w-full h-full bg-gradient-to-b from-[#7c4f2d] via-[#623b1e] to-[#472812] border border-[#d97706]/40 flex flex-col items-center justify-center relative hover:brightness-105 transition-all">
                  <div className="w-[74%] h-[36%] rounded-t-full border border-[#a16c43]/60 mb-2" />
                  <div className="w-[74%] h-[30%] rounded border border-[#a16c43]/60" />
                  <div className="w-3.5 h-3.5 rounded-full bg-gradient-to-br from-amber-200 to-amber-600 shadow absolute right-3 top-1/2" />
                  <span className="font-handwritten text-xl text-amber-100 mt-1">
                    Tap to open
                  </span>
                </div>
              </button>
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 180, damping: 16 }}
            className="space-y-3"
          >
            {/* Cute Kitten Wearing a Red Cap Holding Pink Tulips */}
            <svg viewBox="0 0 200 175" className="w-44 h-40 mx-auto" fill="none">
              <ellipse cx="100" cy="156" rx="58" ry="8" fill="rgba(124, 82, 48, 0.2)" />
              {/* Red Cap */}
              <path d="M62 46 C64 24, 128 24, 130 46 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.2" />
              <path d="M58 46 Q98 40, 146 50 Q120 55, 58 46 Z" fill="#b91c1c" stroke="#7f1d1d" strokeWidth="2" />
              <circle cx="96" cy="27" r="3.5" fill="#991b1b" />

              {/* Cat ears */}
              <polygon points="56,56 48,28 73,46" fill="#fde68a" stroke="#78563c" strokeWidth="2.4" strokeLinejoin="round" />
              <polygon points="134,56 142,28 117,46" fill="#fde68a" stroke="#78563c" strokeWidth="2.4" strokeLinejoin="round" />

              {/* Head & Body */}
              <ellipse cx="96" cy="122" rx="36" ry="34" fill="#fef3c7" stroke="#78563c" strokeWidth="2.5" />
              <ellipse cx="96" cy="74" rx="38" ry="30" fill="#fef3c7" stroke="#78563c" strokeWidth="2.5" />

              {/* Happy Eyes & Blush */}
              <circle cx="82" cy="73" r="4" fill="#1c1619" />
              <circle cx="110" cy="73" r="4" fill="#1c1619" />
              <circle cx="81" cy="71.5" r="1.4" fill="#ffffff" />
              <circle cx="109" cy="71.5" r="1.4" fill="#ffffff" />
              <ellipse cx="72" cy="81" rx="5.5" ry="3" fill="#fda4af" opacity="0.75" />
              <ellipse cx="120" cy="81" rx="5.5" ry="3" fill="#fda4af" opacity="0.75" />
              <polygon points="96,79 92,75 100,75" fill="#fb7185" />
              <path d="M90 83 Q96 88, 102 83" stroke="#78563c" strokeWidth="2" strokeLinecap="round" />

              {/* Pink Tulips Bouquet */}
              <path d="M84 134 L72 98 M96 134 L96 90 M108 134 L120 98" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
              <path d="M64 96 C64 82, 80 82, 80 96 C80 103, 64 103, 64 96 Z" fill="#f472b6" stroke="#be185d" strokeWidth="1.6" />
              <path d="M88 88 C88 73, 104 73, 104 88 C104 95, 88 95, 88 88 Z" fill="#ec4899" stroke="#be185d" strokeWidth="1.6" />
              <path d="M112 96 C112 82, 128 82, 128 96 C128 103, 112 103, 112 96 Z" fill="#fb7185" stroke="#be185d" strokeWidth="1.6" />

              {/* Paws */}
              <ellipse cx="76" cy="122" rx="9" ry="7" fill="#fde68a" stroke="#78563c" strokeWidth="2" />
              <ellipse cx="116" cy="122" rx="9" ry="7" fill="#fde68a" stroke="#78563c" strokeWidth="2" />
            </svg>

            <h3 className="font-serif-editorial text-2xl font-semibold text-[#1c1619]">
              Happy Birthday, {theirName}!
            </h3>
            <p className="font-handwritten text-2xl text-[#be123c]">
              Pink tulips &amp; hugs from {yourName} 🌷
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReplay}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-rose-50 border border-[#dec8ad] text-[#1c1619] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Replay Surprise</span>
              </button>
              <button
                type="button"
                onClick={onCreateOwn}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Make your own free gift</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default function BirthdayReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIdx, setStageIdx] = useState(0);
  const stages = ['postcard', 'bow', 'tree', 'cake', 'balloons', 'letter'];
  const current = stages[stageIdx] || 'letter';

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';

  const handleReplay = () => {
    setStageIdx(0);
    setPinPassed(!gift?.pin);
  };

  if (!pinPassed) {
    return (
      <PinGate
        pin={gift.pin}
        pinHint={gift.pinHint}
        theirName={theirName}
        onUnlock={() => setPinPassed(true)}
      />
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={current}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="w-full"
      >
        {current === 'postcard' && (
          <PostcardIntroStage
            theirName={theirName}
            yourName={yourName}
            occasionLabel="Birthday"
            onContinue={() => setStageIdx(1)}
          />
        )}
        {current === 'bow' && (
          <BowArrowStage
            theirName={theirName}
            occasionTitle="Happy Birthday"
            onComplete={() => setStageIdx(2)}
          />
        )}
        {current === 'tree' && (
          <HeartTreeStage theirName={theirName} onComplete={() => setStageIdx(3)} />
        )}
        {current === 'cake' && (
          <CakeBakingStage gift={gift} onComplete={() => setStageIdx(4)} />
        )}
        {current === 'balloons' && (
          <BalloonPopStage gift={gift} onComplete={() => setStageIdx(5)} />
        )}
        {current === 'letter' && (
          <RevealAtmosphere variant="plum-bokeh" withConfetti>
            <div className="w-full max-w-lg mx-auto">
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="birthday"
                envelopeTone="gold"
              />
              <TinyDoorCatFinale
                gift={gift}
                onReplay={handleReplay}
                onCreateOwn={onCreateOwn}
              />
              <FinalShareCard gift={gift} />
            </div>
          </RevealAtmosphere>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
