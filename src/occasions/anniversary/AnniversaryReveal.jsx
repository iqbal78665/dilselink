import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Clock,
  Heart,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Unlock,
} from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import BowArrowStage from '../../components/reveal/BowArrowStage.jsx';
import HeartTreeStage from '../../components/reveal/HeartTreeStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { GENERATED_IMAGES } from '../../data/occasions.js';
import { playCelebrationChime, playPinTap } from '../../utils/soundEffects.js';

function computeTimeTogether(startDateStr) {
  const start = new Date(`${startDateStr || '2023-02-14'}T00:00:00`);
  const now = new Date();
  if (Number.isNaN(start.getTime()) || start > now) {
    return { years: 1, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, weekends: 52 };
  }

  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthDays = new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    days += prevMonthDays;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  const totalDays = Math.max(0, Math.floor((now - start) / (1000 * 60 * 60 * 24)));
  const weekends = Math.floor(totalDays / 7);

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: now.getHours(),
    minutes: now.getMinutes(),
    seconds: now.getSeconds(),
    weekends,
  };
}

function getAnniversaryHeadline(dateStr) {
  const { years } = computeTimeTogether(dateStr);
  const n = Math.max(1, years);
  const mod100 = n % 100;
  const suffix =
    mod100 >= 11 && mod100 <= 13
      ? 'th'
      : n % 10 === 1
      ? 'st'
      : n % 10 === 2
      ? 'nd'
      : n % 10 === 3
      ? 'rd'
      : 'th';
  return `Happy ${n}${suffix} Anniversary`;
}

function SwirlPadlockCurtainsIntro({ gift, onContinue }) {
  const canvasRef = useRef(null);
  const [padlockUnlocked, setPadlockUnlocked] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    setup();
    window.addEventListener('resize', setup);

    const w = canvas.clientWidth || 375;
    const h = canvas.clientHeight || 700;
    const scale = Math.min(w, h) * 0.0145;

    // 1,520 swirling rose-gold & champagne particles coalescing into a luminous heart
    const count = 1520;
    const colors = ['#fbbf24', '#fb7185', '#f43f5e', '#fde68a', '#fda4af'];
    const particles = Array.from({ length: count }, (_, i) => {
      const t = (i / count) * Math.PI * 2 * 5;
      const spread = 0.72 + Math.random() * 0.38;
      const hx = 16 * Math.pow(Math.sin(t), 3) * spread;
      const hy =
        -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) *
        spread;

      const startAngle = Math.random() * Math.PI * 2;
      const startRadius = Math.max(w, h) * (0.35 + Math.random() * 0.45);
      return {
        sx: w / 2 + Math.cos(startAngle) * startRadius,
        sy: h / 2 + Math.sin(startAngle) * startRadius,
        tx: w / 2 + hx * scale,
        ty: h / 2 - 12 + hy * scale,
        phase: Math.random() * Math.PI * 2,
        size: 1.0 + Math.random() * 1.6,
        color: colors[i % colors.length],
      };
    });

    let progress = 0;
    let tickNum = 0;
    let raf;
    const render = () => {
      const cw = canvas.clientWidth || 375;
      const ch = canvas.clientHeight || 700;
      progress = Math.min(1, progress + 0.016);
      const ease = 1 - Math.pow(1 - progress, 3);
      tickNum += 0.025;

      ctx.clearRect(0, 0, cw, ch);
      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        const swirlOffset = (1 - ease) * 32;
        const px =
          p.sx +
          (p.tx - p.sx) * ease +
          Math.cos(tickNum + p.phase) * (swirlOffset + 2.4);
        const py =
          p.sy +
          (p.ty - p.sy) * ease +
          Math.sin(tickNum + p.phase) * (swirlOffset + 2.4);

        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.55 + Math.sin(tickNum * 1.4 + p.phase) * 0.35;
        ctx.fillRect(px, py, p.size, p.size);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', setup);
    };
  }, []);

  return (
    <RevealAtmosphere variant="rose-velvet">
      {/* 1,520 Rose-Gold Heart Swirl Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-0"
      />

      {/* Full-Viewport Pleated Maroon Velvet Curtains parting left & right */}
      <motion.div
        animate={{ x: padlockUnlocked ? '-100%' : '0%' }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        aria-hidden="true"
        className="fixed left-0 inset-y-0 w-1/2 velvet-curtain-folds border-r-2 border-amber-300/35 shadow-[12px_0_40px_rgba(0,0,0,0.55)] z-20 pointer-events-none"
      />
      <motion.div
        animate={{ x: padlockUnlocked ? '100%' : '0%' }}
        transition={{ duration: 0.9, ease: 'easeInOut' }}
        aria-hidden="true"
        className="fixed right-0 inset-y-0 w-1/2 velvet-curtain-folds border-l-2 border-amber-300/35 shadow-[-12px_0_40px_rgba(0,0,0,0.55)] z-20 pointer-events-none"
      />

      <div className="relative z-30 w-full max-w-md mx-auto text-center">
        {!padlockUnlocked ? (
          <div className="space-y-6">
            <p className="text-xs uppercase tracking-[0.26em] text-amber-200 font-semibold">
              Private Milestone
            </p>
            <button
              type="button"
              onClick={() => {
                playCelebrationChime();
                setPadlockUnlocked(true);
              }}
              aria-label="Unlock pink heart padlock"
              className="mx-auto w-28 h-28 rounded-full bg-gradient-to-br from-pink-400/35 to-rose-600/45 border-2 border-pink-300 text-pink-100 flex items-center justify-center shadow-[0_0_42px_rgba(244,114,182,0.55)] hover:scale-105 transition-transform cursor-pointer backdrop-blur-sm"
            >
              <Lock className="w-10 h-10" aria-hidden="true" />
            </button>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-white">
              Tap the pink heart padlock to part the velvet curtains
            </h2>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35, duration: 0.45 }}
            className="w-full rounded-3xl bg-[#fffbf5] text-[#1c1619] p-7 border-2 border-dashed border-[#e11d48]/65 shadow-2xl space-y-4"
          >
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#be123c] uppercase tracking-wider">
              <Unlock className="w-4 h-4" aria-hidden="true" />
              <span>Stitched Heart Archive</span>
            </div>
            <h2 className="font-serif-editorial text-3xl font-semibold text-[#1c1619]">
              {gift?.theirName} &amp; {gift?.yourName}
            </h2>
            <p className="font-handwritten text-2xl text-[#7e1d4b]">
              Together since {gift?.anniversaryDate || '2023-02-14'} ♥
            </p>
            <button
              type="button"
              onClick={onContinue}
              className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#7e1d4b] to-[#9f1239] hover:from-[#65143b] hover:to-[#881337] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <span>Enter anniversary story</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </div>
    </RevealAtmosphere>
  );
}

function LiveCounterStage({ gift, onContinue }) {
  const [elapsed, setElapsed] = useState(() =>
    computeTimeTogether(gift?.anniversaryDate)
  );

  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(computeTimeTogether(gift?.anniversaryDate));
    }, 1000);
    return () => clearInterval(id);
  }, [gift?.anniversaryDate]);

  const units = [
    { label: 'Months', value: elapsed.years * 12 + elapsed.months },
    { label: 'Days', value: elapsed.days },
    { label: 'Hours', value: elapsed.hours },
    { label: 'Minutes', value: elapsed.minutes },
    { label: 'Seconds', value: elapsed.seconds },
    { label: 'Weekends', value: elapsed.weekends },
  ];

  return (
    <RevealAtmosphere variant="plum-bokeh" withConfetti>
      <div className="w-full max-w-xl mx-auto text-center space-y-6">
        <div className="space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[#7e1d4b]/45 border border-amber-300/40 flex items-center justify-center text-amber-300">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
            Since {gift?.anniversaryDate || '2023-02-14'} · {elapsed.years} {elapsed.years === 1 ? 'Year' : 'Years'}
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
            Every second loved together
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
          {units.map((u) => (
            <div
              key={u.label}
              className="rounded-2xl bg-white/8 backdrop-blur-md border border-amber-200/20 py-4 px-3 shadow-lg"
            >
              <div className="font-serif-editorial text-3xl sm:text-4xl font-bold text-white tabular-nums">
                {String(u.value).padStart(2, '0')}
              </div>
              <div className="text-[11px] uppercase tracking-[0.18em] text-amber-200/90 mt-1">
                {u.label}
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl"
        >
          <span>Compare Then &amp; Now</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </RevealAtmosphere>
  );
}

function ThenAndNowStage({ gift, onContinue }) {
  const [splitPct, setSplitPct] = useState(50);
  const thenImg = gift?.thenPhoto || GENERATED_IMAGES.anniversary;
  const nowImg = gift?.nowPhoto || GENERATED_IMAGES.girlfriend;
  const gallery =
    Array.isArray(gift?.photos) && gift.photos.length > 0
      ? gift.photos
      : [{ url: GENERATED_IMAGES.anniversary, caption: 'Keepsakes' }];

  const handlePointerMove = (e) => {
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = ((e.clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(5, Math.min(95, pct)));
  };

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      <div className="w-full max-w-xl mx-auto">
        <div className="rounded-3xl bg-[#fffdf9]/95 border border-[#f3d0df] p-6 sm:p-8 text-center shadow-2xl">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold mb-1">
            Then &amp; Now
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619] mb-2">
            Look how far we have come
          </h2>
          <p className="text-xs text-[#6f5e63] mb-5">
            Drag the slider left or right to compare
          </p>

          <div
            onPointerDown={handlePointerMove}
            onPointerMove={handlePointerMove}
            className="relative mx-auto w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden border border-[#e6d8cc] select-none touch-none cursor-ew-resize shadow-md"
          >
            <img
              src={nowImg}
              alt="Now"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-[#120e16]/80 text-white text-[11px] font-semibold">
              Now
            </span>

            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            >
              <img
                src={thenImg}
                alt="Then"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#fffdf9]/90 text-[#1c1619] text-[11px] font-semibold">
                Then
              </span>
            </div>

            <div
              className="absolute inset-y-0 w-0.5 bg-white shadow"
              style={{ left: `${splitPct}%` }}
            >
              <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white text-[#7e1d4b] shadow-md flex items-center justify-center text-xs font-bold">
                ⇄
              </div>
            </div>
          </div>

          <div className="max-w-[340px] mx-auto mt-3">
            <input
              type="range"
              min="5"
              max="95"
              value={Math.round(splitPct)}
              onChange={(e) => setSplitPct(Number(e.target.value))}
              aria-label="Compare Then and Now photos"
              className="w-full min-h-[44px] touch-none accent-[#e11d48] cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-4">
            {gallery.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#fff5f0] p-1.5 border border-[#f3d0df] text-center"
              >
                <div className="aspect-square rounded-lg overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.caption || 'Memory'}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <p className="font-handwritten text-base text-[#1c1619] truncate mt-1">
                  {item.caption || 'Us'}
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={onContinue}
            className="mt-6 min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <span>Open “Marked by hand” letter</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </RevealAtmosphere>
  );
}

function MarkedByHandVoiceLetterStage({ gift, onContinue }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const toggleAudio = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setPlaying(true);
    }
  };

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';
  const letterText =
    gift?.message?.trim() ||
    'Happy Anniversary. Every ordinary day with you feels quietly extraordinary.';

  return (
    <RevealAtmosphere variant="plum-bokeh">
      <div className="w-full max-w-lg mx-auto space-y-6">
        {gift?.voiceNoteDataUrl && (
          <div className="rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-5 text-white shadow-xl">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={toggleAudio}
                  className="w-12 h-12 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white flex items-center justify-center cursor-pointer shrink-0"
                  aria-label={playing ? 'Pause voice note' : 'Play voice note'}
                >
                  {playing ? (
                    <Pause className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" aria-hidden="true" />
                  )}
                </button>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-widest text-amber-300 font-semibold truncate">
                    Voice Note from {yourName}
                  </p>
                  <p className="text-sm text-amber-100 mt-0.5 truncate">
                    {playing ? 'Playing personal recording…' : 'Tap play before reading'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 h-8">
                {[12, 22, 16, 28, 18, 24, 14].map((h, idx) => (
                  <motion.span
                    key={idx}
                    animate={playing ? { height: [h * 0.4, h, h * 0.5] } : { height: h * 0.5 }}
                    transition={{
                      duration: 0.65,
                      repeat: playing ? Infinity : 0,
                      delay: idx * 0.08,
                    }}
                    className="w-1 rounded-full bg-amber-300"
                  />
                ))}
              </div>
            </div>
            <audio
              ref={audioRef}
              src={gift.voiceNoteDataUrl}
              onEnded={() => setPlaying(false)}
              className="hidden"
            />
          </div>
        )}

        {/* Marked by Hand Paper Card with Animated Red Oval Circle & Heart Doodle */}
        <div
          className="rounded-3xl bg-[#fffdf6] text-[#1c1619] border border-[#e6d5c1] shadow-2xl p-7 sm:p-10 text-left relative overflow-hidden"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, transparent, transparent 33px, rgba(190, 18, 60, 0.11) 33px, rgba(190, 18, 60, 0.11) 34px)',
            backgroundPosition: '0 14px',
          }}
        >
          <div className="flex items-center justify-between border-b border-[#ead9c6] pb-4 mb-5">
            <div className="relative inline-block">
              <span className="font-handwritten text-3xl text-[#be123c] font-bold">
                Marked by hand
              </span>
              <svg viewBox="0 0 180 48" className="w-44 h-12 -mt-10 -ml-2 pointer-events-none" fill="none" aria-hidden="true">
                <motion.ellipse
                  cx="90"
                  cy="25"
                  rx="82"
                  ry="18"
                  stroke="#e11d48"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: 'easeInOut' }}
                />
              </svg>
            </div>
            <span className="font-handwritten text-2xl text-[#6f5e63]">
              For {theirName}
            </span>
          </div>

          <p className="font-handwritten text-[25px] leading-[34px] text-[#1c1619] whitespace-pre-wrap">
            {letterText}
          </p>

          <div className="mt-7 pt-4 border-t border-[#ead9c6] flex items-end justify-between">
            <div>
              <p className="text-xs text-[#6f5e63]">Always choosing you,</p>
              <p className="font-handwritten text-3xl font-bold text-[#1c1619]">{yourName}</p>
            </div>
            <svg viewBox="0 0 48 44" className="w-12 h-11" fill="none" aria-hidden="true">
              <motion.path
                d="M24 38 C 10 28, 4 16, 12 10 C 18 6, 23 11, 24 15 C 25 11, 30 6, 36 10 C 44 16, 38 28, 24 38 Z"
                stroke="#e11d48"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.85, delay: 0.35 }}
              />
            </svg>
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-xl"
          >
            <span>One last question</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </RevealAtmosphere>
  );
}

function RoseHoldingPolarBear() {
  return (
    <svg viewBox="0 0 160 145" className="w-40 h-36 mx-auto" fill="none" aria-hidden="true">
      {/* Polar Bear Rounded Ears */}
      <circle cx="48" cy="34" r="11" fill="#fffdf9" stroke="#7e1d4b" strokeWidth="2.4" />
      <circle cx="96" cy="34" r="11" fill="#fffdf9" stroke="#7e1d4b" strokeWidth="2.4" />
      <circle cx="48" cy="34" r="5.5" fill="#fbcfe8" />
      <circle cx="96" cy="34" r="5.5" fill="#fbcfe8" />

      {/* Polar Bear Head */}
      <ellipse cx="72" cy="54" rx="30" ry="26" fill="#fffdf9" stroke="#7e1d4b" strokeWidth="2.4" />
      {/* Snout */}
      <ellipse cx="72" cy="60" rx="11" ry="8" fill="#fff5f0" />
      <ellipse cx="72" cy="57" rx="4.2" ry="2.8" fill="#1c1619" />
      <path d="M67 63 Q72 67, 77 63" stroke="#7e1d4b" strokeWidth="1.8" strokeLinecap="round" />

      {/* Eyes & Rosy Cheeks */}
      <circle cx="59" cy="49" r="3" fill="#1c1619" />
      <circle cx="85" cy="49" r="3" fill="#1c1619" />
      <ellipse cx="51" cy="56" rx="5" ry="2.6" fill="#fda4af" opacity="0.85" />
      <ellipse cx="93" cy="56" rx="5" ry="2.6" fill="#fda4af" opacity="0.85" />

      {/* Cozy Polar Bear Body */}
      <ellipse cx="72" cy="104" rx="32" ry="28" fill="#fffdf9" stroke="#7e1d4b" strokeWidth="2.4" />
      {/* Cute Red Scarf */}
      <path d="M46 77 Q72 86, 98 77 Q94 87, 72 89 Q50 87, 46 77 Z" fill="#e11d48" />

      {/* Paw extending out holding a blooming rose */}
      <path d="M96 96 L124 80" stroke="#fffdf9" strokeWidth="9" strokeLinecap="round" />
      <path d="M96 96 L124 80" stroke="#7e1d4b" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="122" y1="98" x2="128" y2="48" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
      <path d="M124 76 L136 69" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="128" cy="43" r="11" fill="#e11d48" />
      <path d="M121 43 C124 36, 132 36, 135 43" stroke="#fda4af" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function ForeverKeepsakeStage({ gift, onReplay, onCreateOwn }) {
  const [meter, setMeter] = useState(25);
  const [completed, setCompleted] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);
  const fwTimerRef = useRef(null);
  const fwRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (fwTimerRef.current) clearTimeout(fwTimerRef.current);
      if (fwRafRef.current) cancelAnimationFrame(fwRafRef.current);
    };
  }, []);

  const launchFireworks = () => {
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

    const colors = ['#f59e0b', '#e11d48', '#d97706', '#fde68a', '#ffffff'];
    const sparks = [];
    for (let burst = 0; burst < 5; burst += 1) {
      const cx = w * (0.16 + burst * 0.17);
      const cy = h * (0.2 + (burst % 2) * 0.15);
      for (let i = 0; i < 30; i += 1) {
        const angle = (Math.PI * 2 * i) / 30;
        const speed = 2 + Math.random() * 4.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: colors[(i + burst) % colors.length],
          life: 1,
        });
      }
    }

    if (fwRafRef.current) cancelAnimationFrame(fwRafRef.current);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      sparks.forEach((s) => {
        if (s.life <= 0) return;
        alive = true;
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.08;
        s.life -= 0.013;
        ctx.save();
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (alive) fwRafRef.current = requestAnimationFrame(tick);
    };
    fwRafRef.current = requestAnimationFrame(tick);
  };

  const handleBoost = () => {
    if (completed) return;
    const next = Math.min(100, meter + 25);
    setMeter(next);
    if (next >= 100) {
      setCompleted(true);
      playCelebrationChime();
      fwTimerRef.current = setTimeout(launchFireworks, 80);
    } else {
      playPinTap();
    }
  };

  const promises =
    Array.isArray(gift?.promises) && gift.promises.length > 0
      ? gift.promises
      : ['Always choose each other first'];

  return (
    <RevealAtmosphere variant="plum-bokeh">
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-30"
      />

      <div className="w-full max-w-lg mx-auto relative z-10">
        {!completed ? (
          <div className="text-center space-y-5">
            <RoseHoldingPolarBear />
            <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
              Forever Meter
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
              Will you keep choosing me, {gift?.theirName}?
            </h2>

            <div className="max-w-xs mx-auto space-y-2">
              <div className="h-4 rounded-full bg-white/15 overflow-hidden p-0.5">
                <motion.div
                  animate={{ width: `${meter}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-[#f43f5e] to-[#fbbf24]"
                />
              </div>
              <p className="text-xs text-amber-200 tabular-nums">{meter}% filled</p>
            </div>

            <button
              type="button"
              onClick={handleBoost}
              className="min-h-[52px] px-8 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] active:scale-95 text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Yes, Forever ❤️ (Tap to fill)</span>
            </button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="space-y-6 text-center"
          >
            {/* 3D Tilt-Reactive Gold-Framed Keepsake Card */}
            <div
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const nx = ((e.clientX - r.left) / r.width - 0.5) * 18;
                const ny = ((e.clientY - r.top) / r.height - 0.5) * -18;
                setTilt({ x: ny, y: nx });
              }}
              onPointerLeave={() => setTilt({ x: 0, y: 0 })}
              style={{
                transform: `perspective(900px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
                transition: 'transform 0.15s ease-out',
              }}
              className="rounded-3xl p-7 sm:p-9 bg-gradient-to-br from-[#2d1326] via-[#170e1c] to-[#2e1e0f] border-2 border-[#fbbf24]/65 shadow-[0_28px_56px_-14px_rgba(245,158,11,0.42)] text-left relative overflow-hidden"
            >
              <div className="flex items-center justify-between border-b border-amber-200/20 pb-4 mb-4">
                <span className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
                  Gold-Framed Keepsake
                </span>
                <span className="text-xs text-amber-200 tabular-nums">
                  Since {gift?.anniversaryDate || '2023-02-14'}
                </span>
              </div>

              <h3 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-white mb-1">
                {gift?.theirName} &amp; {gift?.yourName}
              </h3>
              <p className="font-handwritten text-2xl text-amber-200 mb-5">
                100% Forever Locked In ✨
              </p>

              <div className="space-y-2 text-xs sm:text-sm text-amber-100/90">
                {promises.slice(0, 4).map((p, i) => (
                  <p key={i} className="flex items-start gap-2">
                    <span className="text-amber-300">✦</span>
                    <span>{p}</span>
                  </p>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onReplay}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Replay Surprise</span>
              </button>
              <button
                type="button"
                onClick={onCreateOwn}
                className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Make your own free gift</span>
              </button>
            </div>

            <FinalShareCard gift={gift} />
          </motion.div>
        )}
      </div>
    </RevealAtmosphere>
  );
}

export default function AnniversaryReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIdx, setStageIdx] = useState(0);
  const stages = [
    'postcard',
    'swirl',
    'bow',
    'tree',
    'counter',
    'thennow',
    'voiceletter',
    'forever',
  ];
  const current = stages[stageIdx] || 'postcard';

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';
  const anniversaryTitle = useMemo(
    () => getAnniversaryHeadline(gift?.anniversaryDate),
    [gift?.anniversaryDate]
  );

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
            occasionLabel="Anniversary"
            onContinue={() => setStageIdx(1)}
          />
        )}
        {current === 'swirl' && (
          <SwirlPadlockCurtainsIntro gift={gift} onContinue={() => setStageIdx(2)} />
        )}
        {current === 'bow' && (
          <BowArrowStage
            theirName={theirName}
            occasionTitle={anniversaryTitle}
            onComplete={() => setStageIdx(3)}
          />
        )}
        {current === 'tree' && (
          <HeartTreeStage theirName={theirName} onComplete={() => setStageIdx(4)} />
        )}
        {current === 'counter' && (
          <LiveCounterStage gift={gift} onContinue={() => setStageIdx(5)} />
        )}
        {current === 'thennow' && (
          <ThenAndNowStage gift={gift} onContinue={() => setStageIdx(6)} />
        )}
        {current === 'voiceletter' && (
          <MarkedByHandVoiceLetterStage gift={gift} onContinue={() => setStageIdx(7)} />
        )}
        {current === 'forever' && (
          <ForeverKeepsakeStage
            gift={gift}
            onReplay={() => {
              setStageIdx(0);
              setPinPassed(!gift?.pin);
            }}
            onCreateOwn={onCreateOwn}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
