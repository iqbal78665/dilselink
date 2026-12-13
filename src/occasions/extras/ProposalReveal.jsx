import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Heart, RotateCcw, Sparkles } from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import BowArrowStage from '../../components/reveal/BowArrowStage.jsx';
import HeartTreeStage from '../../components/reveal/HeartTreeStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { RING_STYLES } from './ProposalBuilder.jsx';
import { playCelebrationChime, playPinTap } from '../../utils/soundEffects.js';

function VelvetRingBoxStage({ gift, onReplay, onCreateOwn }) {
  const ring =
    RING_STYLES.find((r) => r.id === gift?.ringStyle) || RING_STYLES[0];

  const [boxOpen, setBoxOpen] = useState(false);
  const [saidYes, setSaidYes] = useState(false);
  const canvasRef = useRef(null);
  const fwTimerRef = useRef(null);
  const fwRafRef = useRef(null);

  useEffect(() => {
    return () => {
      if (fwTimerRef.current) clearTimeout(fwTimerRef.current);
      if (fwRafRef.current) cancelAnimationFrame(fwRafRef.current);
    };
  }, []);

  const launchCelebrationFireworks = () => {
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
    for (let b = 0; b < 5; b += 1) {
      const cx = w * (0.16 + b * 0.17);
      const cy = h * (0.22 + (b % 2) * 0.16);
      for (let i = 0; i < 28; i += 1) {
        const a = (Math.PI * 2 * i) / 28;
        const v = 2 + Math.random() * 4.4;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          color: colors[(i + b) % colors.length],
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

  return (
    <RevealAtmosphere variant="rose-velvet" withConfetti={saidYes}>
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-30"
      />

      <div className="w-full max-w-md mx-auto text-center relative z-10 space-y-5">
        <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300 font-semibold">
          {ring.name}
        </p>

        <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-white">
          {!boxOpen
            ? `Tap to open the box, ${gift?.theirName}`
            : saidYes
            ? 'She said YES! 💍✨'
            : gift?.proposalQuestion || 'Will you marry me? 💍'}
        </h2>

        {/* Animated Velvet Ring Box */}
        <button
          type="button"
          onClick={() => {
            playPinTap();
            setBoxOpen(true);
          }}
          disabled={boxOpen}
          aria-label="Open velvet ring box"
          className="relative mx-auto w-52 h-52 flex items-center justify-center cursor-pointer disabled:cursor-default focus:outline-none"
        >
          {boxOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 0.65, scale: 1.25 }}
              transition={{ duration: 0.7 }}
              className="absolute inset-4 rounded-full bg-amber-300/35 blur-2xl pointer-events-none"
            />
          )}

          <div className="relative w-40 h-32 rounded-2xl bg-gradient-to-b from-[#7e1d4b] to-[#4a0d2a] border-2 border-[#d97706]/65 shadow-2xl flex items-center justify-center">
            {boxOpen && (
              <motion.div
                initial={{ y: 12, scale: 0.6, opacity: 0 }}
                animate={{ y: -16, scale: 1.08, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 180, damping: 14 }}
              >
                <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-lg" fill="none">
                  <circle cx="50" cy="62" r="22" stroke={ring.bandColor} strokeWidth="7" />
                  <polygon
                    points="50,16 64,30 58,42 42,42 36,30"
                    fill={ring.gemColor}
                    stroke={ring.gemStroke}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
            )}

            <motion.div
              animate={{
                y: boxOpen ? -58 : 0,
                rotateX: boxOpen ? 70 : 0,
                opacity: boxOpen ? 0.35 : 1,
              }}
              transition={{ duration: 0.65, ease: 'easeInOut' }}
              className="absolute inset-0 rounded-2xl bg-gradient-to-b from-[#932358] to-[#5e1237] border border-[#f59e0b]/60 flex items-center justify-center"
            >
              {!boxOpen && (
                <span className="font-serif-editorial text-xs text-amber-200 tracking-widest uppercase">
                  Open
                </span>
              )}
            </motion.div>
          </div>
        </button>

        {boxOpen && !saidYes && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-2"
          >
            <button
              type="button"
              onClick={() => {
                setSaidYes(true);
                playCelebrationChime();
                fwTimerRef.current = setTimeout(launchCelebrationFireworks, 80);
              }}
              className="min-h-[52px] px-8 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] active:scale-[0.98] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
            >
              <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>YES! A thousand times yes</span>
            </button>
          </motion.div>
        )}

        {saidYes && (
          <div className="space-y-4 pt-2">
            <p className="font-handwritten text-3xl text-amber-200">
              Forever begins today, {gift?.theirName} &amp; {gift?.yourName} ❤️
            </p>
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
          </div>
        )}
      </div>
    </RevealAtmosphere>
  );
}

export default function ProposalReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIdx, setStageIdx] = useState(0);
  const stages = ['postcard', 'reasons', 'bow', 'tree', 'letter', 'ringbox'];
  const current = stages[stageIdx] || 'ringbox';

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';
  const reasons =
    Array.isArray(gift?.reasons) && gift.reasons.length > 0
      ? gift.reasons
      : [
          'You feel like home no matter where we are',
          'Even silence with you is my favorite conversation',
        ];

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
            occasionLabel="The Big Question"
            onContinue={() => setStageIdx(1)}
          />
        )}
        {current === 'reasons' && (
          <RevealAtmosphere variant="blush-peach" withFloatingHearts>
            <div className="w-full max-w-lg mx-auto rounded-3xl bg-[#fffdf9]/95 border border-[#f3d0df] p-6 sm:p-8 text-center shadow-2xl space-y-5 text-[#1c1619]">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold">
                Before I Ask You Something
              </p>
              <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619]">
                Why it has always been you
              </h2>
              <div className="space-y-2.5 text-left">
                {reasons.map((reason, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl bg-[#fff5f0] border border-[#fad4c8] p-3.5 text-sm text-[#1c1619] flex items-start gap-2.5"
                  >
                    <Heart className="w-4 h-4 text-[#e11d48] fill-current shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setStageIdx(2)}
                className="min-h-[48px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <span>Draw the keepsake bow</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </RevealAtmosphere>
        )}
        {current === 'bow' && (
          <BowArrowStage
            theirName={theirName}
            occasionTitle="For My Forever"
            onComplete={() => setStageIdx(3)}
          />
        )}
        {current === 'tree' && (
          <HeartTreeStage theirName={theirName} onComplete={() => setStageIdx(4)} />
        )}
        {current === 'letter' && (
          <RevealAtmosphere variant="plum-bokeh" withConfetti>
            <div className="w-full max-w-lg mx-auto space-y-6">
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="proposal-preface"
                envelopeTone="gold"
              />
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStageIdx(5)}
                  className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer"
                >
                  <span>Open your velvet box</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </RevealAtmosphere>
        )}
        {current === 'ringbox' && (
          <VelvetRingBoxStage
            gift={gift}
            onReplay={handleReplay}
            onCreateOwn={onCreateOwn}
          />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
