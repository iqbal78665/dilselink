import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Heart, RotateCcw, Sparkles, Sun } from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { playCelebrationChime, playPinTap } from '../../utils/soundEffects.js';

const PLEADING_LINES = [
  'I understand—take all the time you need. Also I brought extra patience 🥺',
  'Okay fair… what if I add your favorite comfort food on top?',
  'Still waiting with a quiet heart and zero excuses.',
  'Almost there… one tiny smile?',
];

function PleadingOrangeCat({ happy = false }) {
  return (
    <svg viewBox="0 0 180 155" className="w-40 h-36 mx-auto" fill="none" aria-hidden="true">
      {/* Orange cat ears */}
      <polygon points="52,50 44,18 74,38" fill="#fb923c" stroke="#9a3412" strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points="128,50 136,18 106,38" fill="#fb923c" stroke="#9a3412" strokeWidth="2.4" strokeLinejoin="round" />
      <polygon points="54,43 50,26 68,38" fill="#fed7aa" />
      <polygon points="126,43 130,26 112,38" fill="#fed7aa" />

      {/* Body & Head */}
      <ellipse cx="90" cy="108" rx="33" ry="30" fill="#fdba74" stroke="#9a3412" strokeWidth="2.4" />
      <ellipse cx="90" cy="64" rx="36" ry="29" fill="#fdba74" stroke="#9a3412" strokeWidth="2.4" />
      <path d="M84 40 L86 48 M90 38 L90 48 M96 40 L94 48" stroke="#c2410c" strokeWidth="2.4" strokeLinecap="round" />

      {/* Eyes */}
      {happy ? (
        <>
          <path d="M71 62 Q76 55, 81 62" stroke="#1c1619" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M99 62 Q104 55, 109 62" stroke="#1c1619" strokeWidth="2.6" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="76" cy="62" r="5.5" fill="#1c1619" />
          <circle cx="104" cy="62" r="5.5" fill="#1c1619" />
          <circle cx="74" cy="59.5" r="2.2" fill="#ffffff" />
          <circle cx="102" cy="59.5" r="2.2" fill="#ffffff" />
          <circle cx="78" cy="64" r="1.1" fill="#ffffff" />
          <circle cx="106" cy="64" r="1.1" fill="#ffffff" />
        </>
      )}

      {/* Rosy Blush */}
      <ellipse cx="66" cy="71" rx="5.5" ry="3" fill="#fda4af" opacity="0.85" />
      <ellipse cx="114" cy="71" rx="5.5" ry="3" fill="#fda4af" opacity="0.85" />

      {/* Mouth */}
      {happy ? (
        <path d="M84 72 Q90 79, 96 72" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
      ) : (
        <path d="M85 75 Q90 71, 95 75" stroke="#9a3412" strokeWidth="2.2" strokeLinecap="round" />
      )}

      {/* Touching pleading paws together OR holding celebration pink tulips */}
      {!happy ? (
        <motion.g
          animate={{ y: [0, -2.5, 0] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <ellipse cx="82" cy="108" rx="9" ry="7" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
          <ellipse cx="98" cy="108" rx="9" ry="7" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
          <line x1="87" y1="108" x2="93" y2="108" stroke="#9a3412" strokeWidth="1.8" />
        </motion.g>
      ) : (
        <g>
          <path d="M116 122 L128 84 M124 122 L140 90" stroke="#15803d" strokeWidth="2.8" strokeLinecap="round" />
          <path d="M120 82 C120 68, 136 68, 136 82 C136 88, 120 88, 120 82 Z" fill="#f472b6" stroke="#be185d" strokeWidth="1.5" />
          <path d="M132 88 C132 76, 148 76, 148 88 C148 94, 132 94, 132 88 Z" fill="#fb7185" stroke="#be185d" strokeWidth="1.5" />
          <ellipse cx="110" cy="112" rx="8" ry="6" fill="#ffedd5" stroke="#9a3412" strokeWidth="2" />
        </g>
      )}
    </svg>
  );
}

function RainyCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const w = canvas.clientWidth || 375;
    const h = canvas.clientHeight || 720;
    const drops = Array.from({ length: 56 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      len: 12 + Math.random() * 14,
      speed: 3 + Math.random() * 2.5,
    }));

    let raf;
    const tick = () => {
      const cw = canvas.clientWidth || 375;
      const ch = canvas.clientHeight || 720;
      ctx.clearRect(0, 0, cw, ch);
      ctx.strokeStyle = 'rgba(191, 219, 254, 0.25)';
      ctx.lineWidth = 1.2;
      drops.forEach((d) => {
        d.y += d.speed;
        if (d.y > ch) {
          d.y = -d.len;
          d.x = Math.random() * cw;
        }
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1.5, d.y + d.len);
        ctx.stroke();
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}

export default function ApologyReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stage, setStage] = useState('postcard'); // 'postcard' | 'letter' | 'meter'
  const [meter, setMeter] = useState(20);
  const [pleaCount, setPleaCount] = useState(0);
  const [forgiven, setForgiven] = useState(false);
  const confettiRef = useRef(null);
  const confettiTimerRef = useRef(null);
  const confettiRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (confettiTimerRef.current) clearTimeout(confettiTimerRef.current);
      if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    };
  }, []);

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';

  const launchBlueConfetti = () => {
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#38bdf8', '#60a5fa', '#2563eb', '#93c5fd', '#fde68a', '#ffffff'];
    const parts = Array.from({ length: 68 }, () => ({
      x: w / 2,
      y: h * 0.44,
      vx: (Math.random() - 0.5) * 9.5,
      vy: -Math.random() * 8 - 2,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
    }));

    if (confettiRafRef.current) cancelAnimationFrame(confettiRafRef.current);
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      parts.forEach((p) => {
        if (p.life <= 0) return;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.15;
        p.life -= 0.012;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
        ctx.restore();
      });
      if (alive) confettiRafRef.current = requestAnimationFrame(tick);
    };
    confettiRafRef.current = requestAnimationFrame(tick);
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
      {stage === 'postcard' ? (
        <motion.div
          key="apology-postcard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="w-full"
        >
          <PostcardIntroStage
            theirName={theirName}
            yourName={yourName}
            occasionLabel="Peace Offering"
            onContinue={() => setStage('letter')}
          />
        </motion.div>
      ) : stage === 'letter' ? (
        <motion.div
          key="apology-letter"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="w-full"
        >
          <RevealAtmosphere variant="royal-cobalt">
            <RainyCanvas />

            <div className="relative z-10 w-full max-w-lg mx-auto space-y-6 text-center">
              <div className="space-y-1.5">
                <p className="text-[11px] uppercase tracking-[0.22em] text-sky-200 font-semibold">
                  {gift?.apologyReason || 'An honest apology'}
                </p>
                <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
                  I’m truly sorry, {theirName}
                </h2>
                {gift?.promiseLine && (
                  <p className="text-xs sm:text-sm text-sky-100/90 max-w-md mx-auto">
                    My promise: “{gift.promiseLine}”
                  </p>
                )}
              </div>

              {gift?.photos?.[0]?.url && (
                <div className="max-w-[220px] mx-auto bg-white p-2.5 pb-4 rounded-xl border border-[#e6d8cc] shadow-lg rotate-[-1.5deg] text-center">
                  <div className="aspect-square rounded-lg overflow-hidden">
                    <img
                      src={gift.photos[0].url}
                      alt={gift.photos[0].caption || 'Us'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <p className="font-handwritten text-xl text-[#1c1619] mt-2">
                    {gift.photos[0].caption || 'Us'}
                  </p>
                </div>
              )}

              {/* Crimson Envelope with Gold I ❤️ U Seal -> Lined Notepad Letter */}
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="apology"
                envelopeTone="crimson"
                sealLabel="I ♥ U"
              />

              {/* Adorable Pleading Orange Kitten Touching Paws Below Letter */}
              <div className="pt-1 space-y-2">
                <PleadingOrangeCat />
                <p className="font-handwritten text-2xl text-sky-200">
                  waiting quietly with zero excuses 👉👈
                </p>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setStage('meter')}
                  className="min-h-[50px] px-8 py-3 rounded-full bg-white hover:bg-sky-50 text-[#1e3a8a] text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <span>Answer my peace offering 🥺</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </RevealAtmosphere>
        </motion.div>
      ) : (
        <motion.div
          key="apology-meter"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full"
        >
          <RevealAtmosphere variant={forgiven ? 'sunlit-sky' : 'royal-cobalt'}>
            {!forgiven && <RainyCanvas />}

            <canvas
              ref={confettiRef}
              className="fixed inset-0 w-full h-full pointer-events-none z-30"
            />

            <div className="relative z-10 w-full max-w-md mx-auto text-center space-y-5">
              <PleadingOrangeCat happy={forgiven} />

              {forgiven ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#1d4ed8]">
                  <Sun className="w-4 h-4 text-[#f59e0b]" aria-hidden="true" />
                  <span>Thank you for forgiving me ✨</span>
                </div>
              ) : (
                <p className="text-[11px] uppercase tracking-[0.22em] text-sky-200 font-semibold">
                  Peace Offering
                </p>
              )}

              <h2
                className={`font-serif-editorial text-3xl sm:text-4xl font-semibold ${
                  forgiven ? 'text-[#0f172a]' : 'text-white'
                }`}
              >
                {forgiven
                  ? `You made my day, ${theirName}! 🌷`
                  : `Will you forgive me? 🥺`}
              </h2>

              <div className="max-w-xs mx-auto space-y-1.5">
                <div
                  className={`h-4 rounded-full overflow-hidden p-0.5 ${
                    forgiven ? 'bg-sky-200' : 'bg-white/15'
                  }`}
                >
                  <motion.div
                    animate={{ width: `${meter}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#38bdf8] to-[#ec4899]"
                  />
                </div>
                <p
                  className={`text-xs tabular-nums ${
                    forgiven ? 'text-[#1e40af] font-semibold' : 'text-sky-100'
                  }`}
                >
                  {meter}% forgiven
                </p>
              </div>

              {!forgiven ? (
                <>
                  {pleaCount > 0 && (
                    <p className="text-xs sm:text-sm text-amber-200 max-w-xs mx-auto leading-relaxed">
                      {PLEADING_LINES[(pleaCount - 1) % PLEADING_LINES.length]}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setMeter(100);
                        setForgiven(true);
                        playCelebrationChime();
                        confettiTimerRef.current = setTimeout(launchBlueConfetti, 80);
                      }}
                      className="w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-full bg-white hover:bg-sky-50 text-[#1e3a8a] text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 shadow-xl cursor-pointer"
                    >
                      <Heart className="w-4 h-4 fill-current text-[#e11d48]" aria-hidden="true" />
                      <span>Yes, I forgive you ❤️</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        playPinTap();
                        setPleaCount((c) => c + 1);
                        setMeter((m) => Math.min(92, m + 18));
                      }}
                      className="w-full sm:w-auto min-h-[48px] px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/25 text-xs sm:text-sm font-medium text-sky-100 cursor-pointer"
                    >
                      Not yet 🥺
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-5 pt-2">
                  <p className="text-sm sm:text-base text-[#1e293b]">
                    {gift?.promiseLine || 'Promise to cherish you better every single day.'}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setStage('postcard');
                        setMeter(20);
                        setPleaCount(0);
                        setForgiven(false);
                        setPinPassed(!gift?.pin);
                      }}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-white hover:bg-sky-50 border border-sky-200 text-[#0f172a] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Replay Surprise</span>
                    </button>
                    <button
                      type="button"
                      onClick={onCreateOwn}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#1d4ed8] hover:bg-[#1e40af] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                      <span>Make your own free gift</span>
                    </button>
                  </div>
                  <FinalShareCard gift={gift} lightSurface />
                </div>
              )}
            </div>
          </RevealAtmosphere>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
