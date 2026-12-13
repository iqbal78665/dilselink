import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flame, Mic, RotateCcw, Sparkles } from 'lucide-react';
import { playCelebrationChime, playPinTap, unlockAudio } from '../utils/soundEffects.js';

export default function InteractiveCandleDemo({
  recipientName = 'Ananya',
  compact = false,
  onWishComplete,
}) {
  const [isLit, setIsLit] = useState(true);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const canvasRef = useRef(null);
  const audioCleanupRef = useRef(null);
  const confettiRafRef = useRef(null);
  const wishTimerRef = useRef(null);

  const launchConfetti = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#7e1d4b', '#b8326a', '#d97706', '#f59e0b', '#f5ebe0', '#ffffff'];
    const particles = Array.from({ length: 48 }, () => ({
      x: width / 2 + (Math.random() - 0.5) * 40,
      y: height * 0.42,
      vx: (Math.random() - 0.5) * 7.5,
      vy: -Math.random() * 6.5 - 2,
      size: Math.random() * 5 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.25,
      life: 1,
    }));

    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      let alive = false;
      particles.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.16;
        p.rotation += p.vr;
        p.life -= 0.015;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      if (alive) {
        confettiRafRef.current = requestAnimationFrame(tick);
      }
    };
    confettiRafRef.current = requestAnimationFrame(tick);
  };

  const extinguishCandle = () => {
    if (!isLit) return;
    unlockAudio();
    setIsLit(false);
    setMicActive(false);
    if (audioCleanupRef.current) {
      audioCleanupRef.current();
      audioCleanupRef.current = null;
    }
    playCelebrationChime();
    launchConfetti();
    if (onWishComplete) {
      if (wishTimerRef.current) clearTimeout(wishTimerRef.current);
      wishTimerRef.current = setTimeout(() => onWishComplete(), 1100);
    }
  };

  const relightCandle = () => {
    unlockAudio();
    playPinTap();
    setIsLit(true);
    setMicError('');
  };

  const startMicBlowDetection = async () => {
    setMicError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Mic unavailable here — just tap the flame!');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContextClass();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let stopped = false;
      const checkVolume = () => {
        if (stopped) return;
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((sum, val) => sum + val, 0) / data.length;
        if (avg > 44) {
          extinguishCandle();
          return;
        }
        requestAnimationFrame(checkVolume);
      };
      requestAnimationFrame(checkVolume);

      audioCleanupRef.current = () => {
        stopped = true;
        stream.getTracks().forEach((t) => t.stop());
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      };
    } catch {
      setMicError('Mic permission declined — tap the candle flame instead!');
    }
  };

  useEffect(() => {
    return () => {
      if (audioCleanupRef.current) {
        audioCleanupRef.current();
      }
      if (confettiRafRef.current) {
        cancelAnimationFrame(confettiRafRef.current);
      }
      if (wishTimerRef.current) {
        clearTimeout(wishTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/15 bg-[var(--bg-reveal)] text-white ${
        compact ? 'p-6' : 'p-7 sm:p-10'
      }`}
    >
      {/* Confetti overlay canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />

      {/* Ambient warm candlelight glow */}
      <div
        className={`absolute inset-x-0 top-10 mx-auto w-56 h-56 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
          isLit ? 'opacity-40' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle, rgba(245,158,11,0.7) 0%, rgba(126,29,75,0.4) 55%, transparent 75%)',
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-amber-200/80 font-semibold mb-2">
          Make a wish first
        </p>
        <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-white mb-2">
          {isLit
            ? `Close your eyes, ${recipientName}`
            : 'Your wish is on its way ✨'}
        </h3>
        <p className="text-sm text-[#c7bfcf] max-w-md mb-6">
          {isLit
            ? 'Tap the flickering candle flame (or blow into your mic) to make a quiet birthday wish.'
            : 'The smoke drifted up with your wish. Relight anytime or keep going.'}
        </p>

        {/* Interactive Cake Slice & Candle */}
        <button
          type="button"
          onClick={isLit ? extinguishCandle : relightCandle}
          aria-label={isLit ? 'Blow out the birthday candle' : 'Relight the birthday candle'}
          className="relative group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-2xl px-8 pt-10 pb-4 transition-transform active:scale-[0.98]"
        >
          {/* Smoke wisps after blowing out */}
          <AnimatePresence>
            {!isLit && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: [0, 0.75, 0], y: -38 }}
                transition={{ duration: 1.8, ease: 'easeOut' }}
                className="absolute left-1/2 -translate-x-1/2 top-2 pointer-events-none"
              >
                <svg viewBox="0 0 40 50" className="w-8 h-10 text-slate-300/75" fill="none">
                  <path
                    d="M20 46 C 14 36, 26 28, 18 16 C 14 10, 24 6, 20 2"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>
              </motion.div>
            )}
          </AnimatePresence>

          <svg viewBox="0 0 220 180" className="w-52 sm:w-60 h-auto mx-auto" fill="none">
            {/* Flickering Flame */}
            {isLit && (
              <g>
                <motion.ellipse
                  cx="110"
                  cy="28"
                  rx="13"
                  ry="20"
                  fill="rgba(251, 191, 36, 0.25)"
                  animate={{ scale: [1, 1.16, 0.96, 1.08, 1] }}
                  transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '110px', originY: '42px' }}
                />
                <motion.path
                  d="M110 10 C 118 22, 121 32, 110 42 C 99 32, 102 22, 110 10 Z"
                  fill="#f59e0b"
                  animate={{
                    scaleX: [1, 0.92, 1.06, 0.96, 1],
                    scaleY: [1, 1.08, 0.95, 1.05, 1],
                    rotate: [-2, 3, -3, 2, 0],
                  }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                  style={{ originX: '110px', originY: '42px' }}
                />
                <motion.path
                  d="M110 20 C 114 27, 115 35, 110 40 C 105 35, 106 27, 110 20 Z"
                  fill="#fef08a"
                  animate={{ scaleY: [1, 1.12, 0.92, 1] }}
                  transition={{ duration: 0.7, repeat: Infinity }}
                  style={{ originX: '110px', originY: '40px' }}
                />
              </g>
            )}

            {/* Candle wick */}
            <line x1="110" y1="41" x2="110" y2="50" stroke="#475569" strokeWidth="2.5" strokeLinecap="round" />

            {/* Striped Wax Candle */}
            <rect x="103" y="49" width="14" height="38" rx="4" fill="#fffdf9" />
            <path d="M103 58 L117 53 M103 68 L117 63 M103 78 L117 73" stroke="#7e1d4b" strokeWidth="3" />

            {/* Wine-berries on top */}
            <path d="M74 84 C 74 75, 86 75, 86 84 C 86 90, 80 93, 74 84 Z" fill="#7e1d4b" />
            <path d="M138 86 C 138 77, 150 77, 150 86 C 150 92, 144 95, 138 86 Z" fill="#65143b" />

            {/* Cake Slice Body */}
            <path d="M44 96 L176 96 L168 144 L52 144 Z" fill="#fde68a" />
            <rect x="50" y="114" width="120" height="8" fill="#7e1d4b" opacity="0.75" />

            {/* Cream Icing Drip */}
            <path
              d="M42 92 C 42 84, 178 84, 178 92 L 176 102 C 166 109, 158 97, 148 104 C 136 112, 128 98, 114 106 C 102 112, 92 98, 80 105 C 68 111, 56 97, 44 102 Z"
              fill="#fffdf9"
            />

            {/* Ceramic Plate */}
            <ellipse cx="110" cy="148" rx="84" ry="12" fill="#e2d9d3" />
            <ellipse cx="110" cy="146" rx="74" ry="8" fill="#f8f4f0" />
          </svg>
        </button>

        {/* Action controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {isLit ? (
            <>
              <button
                type="button"
                onClick={extinguishCandle}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center gap-2 transition-all cursor-pointer shadow-lg"
                style={{ boxShadow: '0 10px 20px -6px var(--color-primary-shadow)' }}
              >
                <Flame className="w-4 h-4" aria-hidden="true" />
                <span>Blow out candle</span>
              </button>
              <button
                type="button"
                onClick={startMicBlowDetection}
                className={`min-h-[44px] px-4 py-2.5 rounded-full text-sm font-medium inline-flex items-center gap-2 border transition-all cursor-pointer ${
                  micActive
                    ? 'bg-amber-500/20 border-amber-300 text-amber-200'
                    : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
                }`}
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>{micActive ? 'Listening for your breath...' : 'Use mic to blow'}</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={relightCandle}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-sm font-medium inline-flex items-center gap-2 transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Relight candle</span>
            </button>
          )}
        </div>

        {micError && (
          <p className="mt-3 text-xs text-amber-200/90 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{micError}</span>
          </p>
        )}
      </div>
    </div>
  );
}
