import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Heart } from 'lucide-react';
import RevealAtmosphere from './RevealAtmosphere.jsx';
import { playCelebrationChime, playPinTap } from '../../utils/soundEffects.js';

const GRADIENTS = [
  'url(#h3dRose)',
  'url(#h3dPeach)',
  'url(#h3dCoral)',
  'url(#h3dGold)',
  'url(#h3dBlush)',
];

/**
 * Deterministically generate 82 lush 3D heart-balloon slots clustered strictly
 * inside a symmetric upper heart-shaped canopy (x: 104..256, y: 50..186),
 * completely clear of the lower trunk (y: 192..304) and ground shadow (y: 308).
 */
function buildDenseHeartCanopy() {
  const slots = [];
  const centerX = 180;
  const centerY = 108;

  const rings = [
    { scale: 4.5, count: 28, sizeBase: 0.72, jitter: 2.6 },
    { scale: 3.45, count: 22, sizeBase: 0.78, jitter: 2.4 },
    { scale: 2.4, count: 16, sizeBase: 0.85, jitter: 2.2 },
    { scale: 1.4, count: 10, sizeBase: 0.9, jitter: 1.8 },
    { scale: 0.55, count: 5, sizeBase: 0.96, jitter: 1.0 },
  ];

  let idx = 0;
  rings.forEach((ring, rIdx) => {
    for (let i = 0; i < ring.count; i += 1) {
      const t = (i / ring.count) * Math.PI * 2 + rIdx * 0.23;
      const hx = 16 * Math.pow(Math.sin(t), 3);
      const hy = -(
        13 * Math.cos(t) -
        5 * Math.cos(2 * t) -
        2 * Math.cos(3 * t) -
        Math.cos(4 * t)
      );
      const jitterX = Math.sin(idx * 2.7) * ring.jitter;
      const jitterY = Math.cos(idx * 3.1) * (ring.jitter * 0.85);
      slots.push({
        x: Math.round(centerX + hx * ring.scale + jitterX),
        y: Math.round(centerY + hy * ring.scale + jitterY),
        grad: GRADIENTS[idx % GRADIENTS.length],
        size: Number((ring.sizeBase + ((idx % 3) - 1) * 0.08).toFixed(2)),
        tilt: ((idx * 17) % 30) - 15,
      });
      idx += 1;
    }
  });

  // Add one central anchor heart at the upper canopy heart core
  slots.push({
    x: centerX,
    y: centerY - 2,
    grad: GRADIENTS[0],
    size: 1.0,
    tilt: 0,
  });

  return slots;
}

// 5 tiny soft petals gently floating downward from the lower canopy edge
const DRIFTING_PETALS = [
  { x: 132, y: 164, delay: 0.2, dur: 4.8, color: '#fb7185', driftX: 12 },
  { x: 158, y: 174, delay: 1.4, dur: 5.2, color: '#fdba74', driftX: -10 },
  { x: 184, y: 178, delay: 0.8, dur: 5.0, color: '#f472b6', driftX: 11 },
  { x: 208, y: 172, delay: 2.0, dur: 5.4, color: '#fde047', driftX: -12 },
  { x: 228, y: 162, delay: 1.1, dur: 4.9, color: '#fda4af', driftX: 9 },
];

export default function HeartTreeStage({ theirName = 'Ananya', onComplete }) {
  const canopy = useMemo(() => buildDenseHeartCanopy(), []);
  const totalHearts = canopy.length; // 82 dense 3D hearts
  const [bloomCount, setBloomCount] = useState(8);
  const [bloomDone, setBloomDone] = useState(false);

  // Smoothly auto-bloom the full heart canopy over ~2.4 seconds
  useEffect(() => {
    if (bloomCount >= totalHearts) {
      const doneTimer = setTimeout(() => {
        setBloomDone(true);
        playCelebrationChime();
      }, 280);
      return () => clearTimeout(doneTimer);
    }

    const stepTimer = setTimeout(() => {
      setBloomCount((prev) => Math.min(totalHearts, prev + 6));
    }, 175);

    return () => clearTimeout(stepTimer);
  }, [bloomCount, totalHearts]);

  const handleTreeTap = () => {
    if (!bloomDone) {
      playPinTap();
      setBloomCount(totalHearts);
      setBloomDone(true);
      playCelebrationChime();
      return;
    }
    onComplete?.();
  };

  return (
    <RevealAtmosphere variant="blush-peach" withSunburst withFloatingHearts>
      <div className="w-full max-w-xl mx-auto text-center space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#be123c] font-semibold">
            Blooming Heart-Balloon Tree
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#5c132b]">
            {bloomDone
              ? `In full bloom for ${theirName} ✨`
              : `Growing a heart tree for ${theirName}…`}
          </h2>
          <p className="text-xs sm:text-sm text-[#7a4b58] tabular-nums">
            {bloomDone
              ? 'Tap the tree or continue below to open the next keepsake'
              : `${bloomCount} of ${totalHearts} pink, peach, coral & golden hearts blooming`}
          </p>
        </div>

        {/* Centered Full-Viewport Heart Tree */}
        <button
          type="button"
          onClick={handleTreeTap}
          aria-label={
            bloomDone
              ? 'Tap tree to continue to next keepsake'
              : 'Tap tree to finish blooming hearts'
          }
          className="w-full max-w-[420px] mx-auto block cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e11d48] rounded-3xl"
        >
          <svg
            viewBox="0 0 360 325"
            className="w-full h-auto mx-auto block drop-shadow-[0_18px_30px_rgba(126,29,75,0.16)]"
          >
            <defs>
              <radialGradient id="h3dRose" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#ffe4e6" />
                <stop offset="32%" stopColor="#fb7185" />
                <stop offset="76%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#881337" />
              </radialGradient>
              <radialGradient id="h3dPeach" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#fff7ed" />
                <stop offset="35%" stopColor="#fdba74" />
                <stop offset="78%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#9a3412" />
              </radialGradient>
              <radialGradient id="h3dCoral" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#fff1f2" />
                <stop offset="34%" stopColor="#fda4af" />
                <stop offset="78%" stopColor="#f43f5e" />
                <stop offset="100%" stopColor="#9f1239" />
              </radialGradient>
              <radialGradient id="h3dGold" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#fefce8" />
                <stop offset="34%" stopColor="#fde047" />
                <stop offset="78%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </radialGradient>
              <radialGradient id="h3dBlush" cx="32%" cy="28%" r="72%">
                <stop offset="0%" stopColor="#fdf2f8" />
                <stop offset="34%" stopColor="#f9a8d4" />
                <stop offset="78%" stopColor="#ec4899" />
                <stop offset="100%" stopColor="#831843" />
              </radialGradient>
            </defs>

            {/* Centered warm ground shadow */}
            <ellipse cx="180" cy="308" rx="82" ry="10" fill="rgba(159, 18, 57, 0.14)" />

            {/* Centered Organic Trunk & Upper Crown Branches */}
            <motion.path
              d="M174 306 C173 268, 176 232, 179 182"
              fill="none"
              stroke="#4a2c18"
              strokeWidth="15"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
            <motion.path
              d="M184 306 C185 268, 181 232, 179 182"
              fill="none"
              stroke="#6b4226"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />

            {/* Symmetric Upper Canopy Branches tucked behind the heart crown */}
            <motion.path
              d="M178 214 C162 184, 140 164, 120 140"
              fill="none"
              stroke="#5c3820"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.12 }}
            />
            <motion.path
              d="M181 214 C198 184, 220 164, 240 140"
              fill="none"
              stroke="#5c3820"
              strokeWidth="8"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
            />
            <motion.path
              d="M178 184 C166 154, 152 132, 138 106"
              fill="none"
              stroke="#6b4226"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.22 }}
            />
            <motion.path
              d="M182 184 C194 154, 208 132, 222 106"
              fill="none"
              stroke="#6b4226"
              strokeWidth="5"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.45, delay: 0.24 }}
            />
            <motion.path
              d="M180 182 C180 156, 180 132, 180 108"
              fill="none"
              stroke="#784b2c"
              strokeWidth="4"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.4, delay: 0.28 }}
            />

            {/* 82 Glossy 3D Hearts anchored strictly inside the upper heart silhouette */}
            {canopy.slice(0, bloomCount).map((slot, index) => (
              <g key={index} transform={`translate(${slot.x}, ${slot.y})`}>
                <motion.g
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{
                    scale: slot.size,
                    opacity: 1,
                    y: [0, -1.8, 0],
                  }}
                  transition={{
                    scale: {
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                    },
                    opacity: { duration: 0.2 },
                    y: {
                      duration: 2.8 + (index % 5) * 0.28,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    },
                  }}
                  style={{ transformOrigin: '0px 0px' }}
                >
                  <g transform={`rotate(${slot.tilt})`}>
                    <path
                      d="M0 12.5 C -12.5 3.8, -17.5 -7, -8.5 -13.2 C -2.5 -17, 0 -10.5, 0 -7.5 C 0 -10.5, 2.5 -17, 8.5 -13.2 C 17.5 -7, 12.5 3.8, 0 12.5 Z"
                      fill={slot.grad}
                    />
                    <ellipse
                      cx="-4.5"
                      cy="-6.8"
                      rx="2.2"
                      ry="3.6"
                      transform="rotate(-24 -4.5 -6.8)"
                      fill="rgba(255,255,255,0.52)"
                    />
                  </g>
                </motion.g>
              </g>
            ))}

            {/* 5 Tiny Soft Petals Gently Drifting Downward */}
            {DRIFTING_PETALS.map((petal, idx) => (
              <motion.ellipse
                key={`drift-${idx}`}
                cx={petal.x}
                cy={petal.y}
                rx="4"
                ry="2.4"
                fill={petal.color}
                initial={{ y: 0, opacity: 0 }}
                animate={{
                  y: [0, 92],
                  x: [0, petal.driftX, 0],
                  rotate: [0, 160],
                  opacity: [0, 0.85, 0],
                }}
                transition={{
                  duration: petal.dur,
                  repeat: Infinity,
                  delay: petal.delay,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </svg>
        </button>

        {/* Bottom CTA: smoothly reveals glowing Continue pill once bloomed */}
        <div className="min-h-[54px] flex items-center justify-center pt-1">
          <AnimatePresence mode="wait">
            {bloomDone ? (
              <motion.button
                key="continue-btn"
                type="button"
                onClick={onComplete}
                initial={{ opacity: 0, y: 10, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="min-h-[48px] px-8 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm sm:text-base font-semibold inline-flex items-center gap-2 shadow-[0_10px_28px_rgba(225,29,72,0.42)] transition-all cursor-pointer"
              >
                <span>Continue ✨</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </motion.button>
            ) : (
              <motion.button
                key="bloom-hint"
                type="button"
                onClick={handleTreeTap}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="min-h-[44px] px-5 py-2 rounded-full bg-white/80 hover:bg-white border border-[#f3d0df] text-[#be123c] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 fill-current text-[#e11d48]" aria-hidden="true" />
                <span>Tap tree to bloom faster</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>
    </RevealAtmosphere>
  );
}
