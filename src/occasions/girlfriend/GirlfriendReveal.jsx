import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  RotateCcw,
  Sparkles,
  Stamp,
} from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import BowArrowStage from '../../components/reveal/BowArrowStage.jsx';
import HeartTreeStage from '../../components/reveal/HeartTreeStage.jsx';
import PhotoPuzzleStage from '../../components/reveal/PhotoPuzzleStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { GENERATED_IMAGES } from '../../data/occasions.js';
import {
  playCelebrationChime,
  playDoorKnock,
  playPinTap,
} from '../../utils/soundEffects.js';

function RoseBlossomSvg({ color = '#f472b6', inner = '#fce7f3', size = 56 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <circle cx="30" cy="30" r="24" fill={color} opacity="0.88" />
      <circle cx="22" cy="24" r="14" fill={inner} opacity="0.45" />
      <circle cx="38" cy="24" r="14" fill={color} />
      <path d="M18 32 C22 18, 38 18, 42 32 C38 42, 22 42, 18 32 Z" fill={inner} opacity="0.55" />
      <path d="M24 30 C26 24, 34 24, 36 30 C34 36, 26 36, 24 30 Z" fill="#be123c" opacity="0.35" />
    </svg>
  );
}

function RoseCascadeCoupleIntro({ gift, onContinue }) {
  const [rosesParted, setRosesParted] = useState(false);
  const canvasRef = useRef(null);

  useEffect(() => {
    const t = setTimeout(() => setRosesParted(true), 450);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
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

    const colors = ['#f472b6', '#fda4af', '#fed7aa', '#fff1f2', '#ffffff'];
    const petals = Array.from({ length: 42 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: 0.7 + Math.random() * 1.1,
      vx: (Math.random() - 0.5) * 0.7,
      size: 5 + Math.random() * 5.5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.03,
      color: colors[Math.floor(Math.random() * colors.length)],
    }));

    let raf;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      petals.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.35;
        p.rot += p.vrot;
        if (p.y > h + 14) {
          p.y = -14;
          p.x = Math.random() * w;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      {/* Ambient Rose Petal Cascade */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-10"
      />

      {/* Parting Layered Rose Curtains (Left & Right) */}
      <motion.div
        animate={{ x: rosesParted ? '-88%' : '0%' }}
        transition={{ duration: 1.15, ease: 'easeInOut' }}
        aria-hidden="true"
        className="fixed left-0 inset-y-0 w-1/2 pointer-events-none z-20 flex flex-wrap content-around justify-end pr-2 bg-gradient-to-r from-[#ffe4e6] via-[#fecdd3]/90 to-transparent"
      >
        <RoseBlossomSvg color="#fb7185" inner="#fff1f2" size={72} />
        <RoseBlossomSvg color="#fdba74" inner="#fff7ed" size={64} />
        <RoseBlossomSvg color="#ffffff" inner="#ffe4e6" size={70} />
        <RoseBlossomSvg color="#f472b6" inner="#fdf2f8" size={66} />
        <RoseBlossomSvg color="#fb7185" inner="#fff1f2" size={76} />
      </motion.div>

      <motion.div
        animate={{ x: rosesParted ? '88%' : '0%' }}
        transition={{ duration: 1.15, ease: 'easeInOut' }}
        aria-hidden="true"
        className="fixed right-0 inset-y-0 w-1/2 pointer-events-none z-20 flex flex-wrap content-around justify-start pl-2 bg-gradient-to-l from-[#ffe4e6] via-[#fecdd3]/90 to-transparent"
      >
        <RoseBlossomSvg color="#ffffff" inner="#fff1f2" size={74} />
        <RoseBlossomSvg color="#f472b6" inner="#fce7f3" size={66} />
        <RoseBlossomSvg color="#fdba74" inner="#fff7ed" size={72} />
        <RoseBlossomSvg color="#fb7185" inner="#fff1f2" size={64} />
        <RoseBlossomSvg color="#ffffff" inner="#ffe4e6" size={70} />
      </motion.div>

      {/* Warm Cream Watercolor Couple Holding Hands + Highlighted Quote Card */}
      <div className="relative z-10 w-full max-w-lg mx-auto text-center space-y-5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#be123c] font-semibold">
          {gift?.vibe || 'Still butterflies'} {gift?.startDate ? `· Since ${gift.startDate}` : ''}
        </p>

        {/* Warm Cream Watercolor-Style Couple Holding Hands */}
        <svg viewBox="0 0 240 155" className="w-56 h-36 mx-auto drop-shadow-md" fill="none" aria-hidden="true">
          <defs>
            <radialGradient id="wcBlush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(251, 113, 133, 0.34)" />
              <stop offset="70%" stopColor="rgba(253, 186, 116, 0.16)" />
              <stop offset="100%" stopColor="rgba(255, 245, 240, 0)" />
            </radialGradient>
          </defs>
          <circle cx="120" cy="76" r="74" fill="url(#wcBlush)" />
          {/* Floating Heart */}
          <path
            d="M120 44 C111 37, 106 29, 113 24 C118 21, 120 26, 120 28 C120 26, 122 21, 127 24 C134 29, 129 37, 120 44 Z"
            fill="#e11d48"
          />
          {/* Left Figure */}
          <circle cx="88" cy="52" r="15" fill="#fde6d8" stroke="#9f1239" strokeWidth="1.2" opacity="0.95" />
          <path d="M73 52 C73 36, 103 36, 103 50 C94 44, 81 45, 73 52 Z" fill="#4a1d34" />
          <path d="M72 72 C72 62, 104 62, 104 72 L106 124 L70 124 Z" fill="#7e1d4b" opacity="0.92" />
          <circle cx="84" cy="52" r="1.8" fill="#1c1619" />
          <circle cx="93" cy="52" r="1.8" fill="#1c1619" />

          {/* Right Figure */}
          <circle cx="152" cy="54" r="15" fill="#fde6d8" stroke="#9f1239" strokeWidth="1.2" opacity="0.95" />
          <path d="M134 58 C134 36, 170 36, 170 60 C164 46, 142 46, 134 58 Z" fill="#6b2144" />
          <path d="M136 74 C136 64, 168 64, 168 74 L174 124 L130 124 Z" fill="#f472b6" opacity="0.9" />
          <circle cx="147" cy="54" r="1.8" fill="#1c1619" />
          <circle cx="156" cy="54" r="1.8" fill="#1c1619" />

          {/* Joined Hands */}
          <path d="M102 88 L120 95 L138 88" stroke="#fde6d8" strokeWidth="6.5" strokeLinecap="round" />
        </svg>

        {/* Stationery Quote Card with Pastel Marker Highlights */}
        <div className="rounded-3xl bg-[#fffdf7] text-[#1c1619] p-6 sm:p-8 border border-[#f3d0df] shadow-xl space-y-3">
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#7e1d4b]">
            The Museum of {gift?.theirName}
          </h2>
          <p className="text-base sm:text-lg text-[#4a363e] leading-relaxed">
            You are my <span className="marker-gold font-semibold">smile</span>, my quiet{' '}
            <span className="marker-peach font-semibold">peace</span>, my favorite{' '}
            <span className="marker-pink font-semibold">love</span>, and my{' '}
            <span className="marker-gold font-semibold">home</span>.
          </p>
          {gift?.museumSubtitle && (
            <p className="text-xs sm:text-sm text-[#6f5e63] italic">
              “{gift.museumSubtitle}”
            </p>
          )}
          <p className="font-handwritten text-2xl text-[#be123c]">
            curated by {gift?.yourName} 🌹
          </p>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="min-h-[50px] px-8 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
        >
          <span>Step inside</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </RevealAtmosphere>
  );
}

function KnockDoorStage({ theirName, onOpen }) {
  const [knocks, setKnocks] = useState(0);
  const [rippleKey, setRippleKey] = useState(0);
  const openTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current) clearTimeout(openTimerRef.current);
    };
  }, []);

  const handleKnock = () => {
    if (knocks >= 3) return;
    const next = knocks + 1;
    playDoorKnock(next);
    setKnocks(next);
    setRippleKey((k) => k + 1);
    if (next === 3) {
      openTimerRef.current = setTimeout(() => onOpen(), 1000);
    }
  };

  return (
    <RevealAtmosphere variant="rose-velvet">
      <div className="w-full max-w-md mx-auto text-center space-y-5">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
            One Visitor Only
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
            {knocks < 3 ? `The Museum of ${theirName}` : 'Doors unlocked ✨'}
          </h2>
          <p className="text-xs sm:text-sm text-[#e4d5e3] tabular-nums">
            {knocks === 0 && 'Knock three times on the brass ring knocker'}
            {knocks === 1 && 'Knock 1… tap two more times'}
            {knocks === 2 && 'Knock 2… one last knock!'}
            {knocks >= 3 && 'Knock 3! Opening into warm museum light…'}
          </p>
        </div>

        {/* Tall Maroon Arched Museum Door with Brass Ring Knocker */}
        <button
          type="button"
          onClick={handleKnock}
          aria-label={`Knock on The Museum of ${theirName} door`}
          className="relative mx-auto w-60 sm:w-64 h-80 sm:h-88 rounded-t-[6.5rem] rounded-b-xl bg-[#240713] border-4 border-[#d97706]/80 shadow-[0_28px_60px_rgba(0,0,0,0.65)] overflow-hidden cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
        >
          {/* Warm Golden Museum Light Inside */}
          <div
            className="absolute inset-0 bg-gradient-to-b from-amber-200 via-[#fde68a] to-amber-50 transition-opacity duration-700"
            style={{ opacity: knocks >= 3 ? 1 : 0.14 }}
          />

          {rippleKey > 0 && (
            <motion.span
              key={rippleKey}
              initial={{ scale: 0.3, opacity: 0.9 }}
              animate={{ scale: 2.4, opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0 m-auto w-24 h-24 rounded-full border-2 border-amber-300 pointer-events-none z-20"
            />
          )}

          <motion.div
            animate={{ rotateY: knocks >= 3 ? -84 : 0 }}
            transition={{ duration: 0.78, ease: 'easeInOut' }}
            style={{ transformOrigin: 'left center' }}
            className="absolute inset-0 bg-gradient-to-b from-[#6b1438] via-[#520d29] to-[#3b071c] flex flex-col items-center justify-between py-9 px-5 border-r-2 border-amber-400/35"
          >
            {/* Brass Plaque */}
            <div className="w-44 rounded-lg bg-[#d97706]/20 border border-[#fbbf24]/65 px-3 py-2 backdrop-blur-xs shadow-sm">
              <span className="block font-serif-editorial text-xs font-semibold text-amber-100">
                The Museum of {theirName}
              </span>
              <span className="block text-[9px] uppercase tracking-[0.18em] text-amber-300/90 mt-0.5">
                One visitor only
              </span>
            </div>

            {/* Brass Ring Knocker */}
            <div className="relative flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-gradient-to-b from-amber-200 to-amber-600 border border-amber-100 shadow-md" />
              <motion.div
                animate={knocks > 0 ? { rotateX: [0, 42, 0] } : {}}
                transition={{ duration: 0.28 }}
                className="-mt-2.5 w-14 h-14 rounded-full border-[5px] border-amber-300 shadow-lg"
              />
            </div>

            <span className="text-[11px] uppercase tracking-[0.22em] text-amber-200/85 font-semibold">
              Knock {knocks}/3
            </span>
          </motion.div>
        </button>
      </div>
    </RevealAtmosphere>
  );
}

function MuseumGalleryAndNotes({ gift, onContinue }) {
  const photos =
    Array.isArray(gift?.photos) && gift.photos.length > 0
      ? gift.photos
      : [{ url: GENERATED_IMAGES.girlfriend, caption: 'My favorite chapter' }];

  const notes =
    Array.isArray(gift?.loveNotes) && gift.loveNotes.length > 0
      ? gift.loveNotes
      : [
          'The way your eyes light up over good food',
          'How calm everything feels when you hold my hand',
          'Your random voice notes during busy days',
        ];

  const [photoIdx, setPhotoIdx] = useState(0);
  const [flippedNotes, setFlippedNotes] = useState([]);

  const toggleNote = (i) => {
    playPinTap();
    setFlippedNotes((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const currentPhoto = photos[photoIdx] || photos[0];

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      <div className="w-full max-w-3xl mx-auto space-y-6">
        <div className="rounded-3xl bg-[#fffdf9]/95 border border-[#f3d0df] p-6 sm:p-8 text-center shadow-xl">
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold mb-1.5">
            Wing 01 · Polaroid Hall
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619] mb-5">
            Moments with {gift?.theirName}
          </h2>

          <div className="max-w-[290px] mx-auto">
            <div
              className="washi-tape w-24 h-6 mx-auto -mb-3 relative z-10 rotate-[-2deg]"
              aria-hidden="true"
            />
            <div className="bg-white p-3.5 pb-5 rounded-xl border border-[#e6d6c6] shadow-md">
              <div className="relative aspect-square rounded-md overflow-hidden bg-[#f5ebe0]">
                <img
                  src={currentPhoto.url}
                  alt=""
                  aria-hidden="true"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center blur-md scale-110 opacity-30"
                />
                <img
                  src={currentPhoto.url}
                  alt={currentPhoto.caption || 'Museum memory'}
                  referrerPolicy="no-referrer"
                  className="relative z-10 w-full h-full object-contain object-center"
                />
              </div>
              <p className="font-handwritten text-2xl text-[#1c1619] mt-3 leading-snug">
                {currentPhoto.caption || 'Us'}
              </p>
            </div>
          </div>

          <div className="mt-5 flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setPhotoIdx((i) => Math.max(0, i - 1))}
              disabled={photoIdx === 0}
              className="min-h-[44px] min-w-[44px] rounded-full border border-[#e6d8cc] flex items-center justify-center text-[#5c4650] disabled:opacity-35 cursor-pointer"
              aria-label="Previous memory"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <span className="text-xs font-medium text-[#6f5e63] tabular-nums">
              {photoIdx + 1} of {photos.length}
            </span>
            <button
              type="button"
              onClick={() => setPhotoIdx((i) => Math.min(photos.length - 1, i + 1))}
              disabled={photoIdx >= photos.length - 1}
              className="min-h-[44px] min-w-[44px] rounded-full border border-[#e6d8cc] flex items-center justify-center text-[#5c4650] disabled:opacity-35 cursor-pointer"
              aria-label="Next memory"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Tap-to-flip Note Wall */}
        <div className="rounded-3xl bg-[#fffdf9]/95 border border-[#f3d0df] p-6 sm:p-8 shadow-xl">
          <div className="text-center mb-5">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#9a4d04] font-semibold mb-1">
              Wing 02 · Note Wall
            </p>
            <h3 className="font-serif-editorial text-2xl font-semibold text-[#1c1619]">
              Tap each note to flip it
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {notes.map((note, idx) => {
              const flipped = flippedNotes.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => toggleNote(idx)}
                  whileTap={{ scale: 0.97 }}
                  className={`min-h-[126px] p-4 rounded-2xl border text-center flex flex-col items-center justify-center transition-colors cursor-pointer ${
                    flipped
                      ? 'bg-[#fff5f0] border-[#e11d48]/45 text-[#1c1619]'
                      : 'bg-[#fce7f3]/75 border-[#f3d0df] text-[#9f1239] hover:bg-[#fce7f3]'
                  }`}
                >
                  {!flipped ? (
                    <>
                      <Heart className="w-5 h-5 text-[#e11d48] mb-1.5" aria-hidden="true" />
                      <span className="font-handwritten text-2xl font-semibold">
                        Note #{idx + 1}
                      </span>
                      <span className="text-[11px] opacity-80 mt-0.5">Tap to flip</span>
                    </>
                  ) : (
                    <p className="font-handwritten text-2xl leading-snug text-[#1c1619]">
                      “{note}”
                    </p>
                  )}
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 text-center">
            <button
              type="button"
              onClick={onContinue}
              className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <span>Unlock the 3×3 puzzle</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </RevealAtmosphere>
  );
}

function PromisesSealStage({ gift, onReplay, onCreateOwn }) {
  const promises =
    Array.isArray(gift?.promises) && gift.promises.length > 0
      ? gift.promises
      : [
          'Always listen first, even on hard days',
          'Never go to sleep angry at each other',
          'Unlimited chai & late-night drives',
        ];

  const [checkedSet, setCheckedSet] = useState(() => promises.map((_, i) => i));
  const [sealed, setSealed] = useState(false);

  const togglePromiseCheck = (idx) => {
    if (sealed) return;
    playPinTap();
    setCheckedSet((prev) =>
      prev.includes(idx) ? prev.filter((x) => x !== idx) : [...prev, idx]
    );
  };

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      <div className="w-full max-w-lg mx-auto space-y-5">
        {/* Dashed Promises Parchment */}
        <div className="rounded-3xl bg-[#fffbf4] text-[#1c1619] border-2 border-dashed border-[#d97706]/55 p-6 sm:p-9 shadow-2xl text-left relative overflow-hidden">
          <div className="text-center mb-6">
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold mb-1.5">
              Final Parchment
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619]">
              Our Promises
            </h2>
            <p className="font-handwritten text-2xl text-[#9f1239]">
              {gift?.theirName} &amp; {gift?.yourName}
            </p>
          </div>

          <ul className="space-y-3 mb-7">
            {promises.map((item, idx) => {
              const isChecked = checkedSet.includes(idx);
              return (
                <li key={idx}>
                  <button
                    type="button"
                    onClick={() => togglePromiseCheck(idx)}
                    disabled={sealed}
                    className={`w-full min-h-[46px] flex items-start gap-3 rounded-2xl border p-3.5 text-sm text-left transition-colors ${
                      sealed ? 'cursor-default' : 'cursor-pointer'
                    } ${
                      isChecked
                        ? 'bg-white border-[#e11d48]/45 text-[#1c1619] font-medium shadow-2xs'
                        : 'bg-[#fff5f0] border-[#e6d8cc] text-[#6f5e63]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 mt-0.5 ${
                        isChecked
                          ? 'bg-[#e11d48] border-[#e11d48] text-white'
                          : 'bg-white border-[#d6b8c4]'
                      }`}
                    >
                      {isChecked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span>{item}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          {!sealed ? (
            <div className="text-center">
              <button
                type="button"
                onClick={() => {
                  playCelebrationChime();
                  setSealed(true);
                }}
                className="min-h-[52px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] active:scale-[0.97] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
              >
                <Stamp className="w-4 h-4" aria-hidden="true" />
                <span>Stamp &amp; Seal Keepsake 💍</span>
              </button>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center space-y-5"
            >
              {/* Framed Keepsake Card with Angled Red "SEALED WITH LOVE" Rubber Stamp */}
              <div className="rounded-2xl bg-[#fffdf9] text-[#1c1619] border-4 border-double border-[#d97706] p-6 shadow-lg relative overflow-hidden">
                <motion.div
                  initial={{ scale: 2.2, opacity: 0, rotate: -24 }}
                  animate={{ scale: 1, opacity: 0.94, rotate: -10 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 16 }}
                  className="inline-block border-4 border-[#dc2626] rounded-xl px-4 py-1.5 text-[#dc2626] mb-3 shadow-xs bg-[#fff1f2]/65"
                >
                  <span className="block font-serif-editorial text-xs sm:text-sm font-extrabold uppercase tracking-[0.22em]">
                    SEALED WITH LOVE
                  </span>
                </motion.div>

                <h3 className="font-serif-editorial text-xl font-semibold text-[#1c1619]">
                  Official Museum Keepsake
                </h3>
                <p className="font-handwritten text-2xl text-[#7e1d4b]">
                  {gift?.theirName} &amp; {gift?.yourName} · {checkedSet.length} promises sealed
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onReplay}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-[#fff5f0] border border-[#e6d8cc] text-[#1c1619] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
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

        {sealed && <FinalShareCard gift={gift} lightSurface />}
      </div>
    </RevealAtmosphere>
  );
}

export default function GirlfriendReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIdx, setStageIdx] = useState(0);
  const stages = [
    'postcard',
    'intro',
    'bow',
    'tree',
    'door',
    'gallery',
    'puzzle',
    'letter',
    'promises',
  ];
  const current = stages[stageIdx] || 'postcard';

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';

  const puzzlePhoto =
    gift?.photos?.[gift?.puzzlePhotoIndex ?? 0]?.url ||
    gift?.photos?.[0]?.url ||
    GENERATED_IMAGES.girlfriend;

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
            occasionLabel="Museum of Us"
            onContinue={() => setStageIdx(1)}
          />
        )}
        {current === 'intro' && (
          <RoseCascadeCoupleIntro gift={gift} onContinue={() => setStageIdx(2)} />
        )}
        {current === 'bow' && (
          <BowArrowStage
            theirName={theirName}
            occasionTitle="Happy Girlfriend's Day"
            onComplete={() => setStageIdx(3)}
          />
        )}
        {current === 'tree' && (
          <HeartTreeStage theirName={theirName} onComplete={() => setStageIdx(4)} />
        )}
        {current === 'door' && (
          <KnockDoorStage theirName={theirName} onOpen={() => setStageIdx(5)} />
        )}
        {current === 'gallery' && (
          <MuseumGalleryAndNotes gift={gift} onContinue={() => setStageIdx(6)} />
        )}
        {current === 'puzzle' && (
          <RevealAtmosphere variant="rose-velvet">
            <PhotoPuzzleStage
              imageUrl={puzzlePhoto}
              theirName={theirName}
              gridSize={3}
              completeLabel="Open your sealed letter"
              onComplete={() => setStageIdx(7)}
            />
          </RevealAtmosphere>
        )}
        {current === 'letter' && (
          <RevealAtmosphere variant="plum-bokeh" withConfetti>
            <div className="w-full max-w-lg mx-auto space-y-6">
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="girlfriend"
                envelopeTone="crimson"
              />
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStageIdx(8)}
                  className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <span>Open Our Promises parchment</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </RevealAtmosphere>
        )}
        {current === 'promises' && (
          <PromisesSealStage
            gift={gift}
            onReplay={handleReplay}
            onCreateOwn={onCreateOwn}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
