import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Target } from 'lucide-react';
import RevealAtmosphere from './RevealAtmosphere.jsx';
import {
  playArrowWhoosh,
  playBowDraw,
  playCelebrationChime,
} from '../../utils/soundEffects.js';

export default function BowArrowStage({
  theirName = 'Ananya',
  occasionTitle = 'make a wish…',
  onComplete,
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);

  const [pullOffset, setPullOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [arrowFlying, setArrowFlying] = useState(false);
  const [arrowPos, setArrowPos] = useState({ x: 96, y: 270, angle: -42 });
  const [targetPos, setTargetPos] = useState({ x: 250, y: 82 });
  const [hit, setHit] = useState(false);
  const [showGridTitle, setShowGridTitle] = useState(false);
  const [misses, setMisses] = useState(0);

  const arrowRafRef = useRef(null);
  const petalRafRef = useRef(null);
  const gridTimerRef = useRef(null);
  const completeTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (arrowRafRef.current) cancelAnimationFrame(arrowRafRef.current);
      if (petalRafRef.current) cancelAnimationFrame(petalRafRef.current);
      if (gridTimerRef.current) clearTimeout(gridTimerRef.current);
      if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (hit) return;
    let raf;
    const start = performance.now();
    const animateTarget = (now) => {
      const t = (now - start) / 1000;
      setTargetPos({
        x: 245 + Math.sin(t * 1.15) * 42,
        y: 84 + Math.cos(t * 1.7) * 18,
      });
      raf = requestAnimationFrame(animateTarget);
    };
    raf = requestAnimationFrame(animateTarget);
    return () => cancelAnimationFrame(raf);
  }, [hit]);

  const spawnPetalBurst = (originX, originY) => {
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

    const colors = ['#f43f5e', '#fb7185', '#fde047', '#ffe4e6', '#ffffff'];
    const petals = Array.from({ length: 56 }, () => ({
      x: (originX / 400) * w,
      y: (originY / 340) * h,
      vx: (Math.random() - 0.5) * 9,
      vy: (Math.random() - 0.65) * 8,
      size: Math.random() * 6 + 5,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.22,
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
    }));

    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      let active = false;
      petals.forEach((p) => {
        if (p.alpha <= 0) return;
        active = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.rot += p.vrot;
        p.alpha -= 0.013;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.58, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      if (active) {
        petalRafRef.current = requestAnimationFrame(tick);
      }
    };
    petalRafRef.current = requestAnimationFrame(tick);
  };

  const shootArrow = (customAngleDeg) => {
    if (arrowFlying || hit) return;

    const aimAngle =
      typeof customAngleDeg === 'number'
        ? customAngleDeg
        : (Math.atan2(-pullOffset.y, -pullOffset.x) * 180) / Math.PI;

    const rad = (aimAngle * Math.PI) / 180;
    const speed = 12;
    let x = 96;
    let y = 270;

    setArrowFlying(true);
    playArrowWhoosh();

    const step = () => {
      x += Math.cos(rad) * speed;
      y += Math.sin(rad) * speed;
      setArrowPos({ x, y, angle: aimAngle });

      const dx = x - targetPos.x;
      const dy = y - targetPos.y;
      if (Math.hypot(dx, dy) < 46) {
        setHit(true);
        setArrowFlying(false);
        playCelebrationChime();
        spawnPetalBurst(targetPos.x, targetPos.y);

        gridTimerRef.current = setTimeout(() => {
          setShowGridTitle(true);
        }, 420);

        completeTimerRef.current = setTimeout(() => {
          onComplete?.();
        }, 2800);
        return;
      }

      if (x > 430 || y < -30 || y > 370 || x < -30) {
        setArrowFlying(false);
        setArrowPos({ x: 96, y: 270, angle: -42 });
        setMisses((m) => m + 1);
        return;
      }
      arrowRafRef.current = requestAnimationFrame(step);
    };
    arrowRafRef.current = requestAnimationFrame(step);
  };

  const handlePointerDown = (e) => {
    if (arrowFlying || hit) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    playBowDraw();
    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const bowScreenX = rect.left + (96 / 400) * rect.width;
    const bowScreenY = rect.top + (270 / 340) * rect.height;

    const rawDx = e.clientX - bowScreenX;
    const rawDy = e.clientY - bowScreenY;
    const dist = Math.hypot(rawDx, rawDy);
    const maxPull = 68;
    const scale = dist > maxPull ? maxPull / dist : 1;

    const clampedX = Math.min(-10, rawDx * scale);
    const clampedY = Math.max(8, rawDy * scale);
    setPullOffset({ x: clampedX, y: clampedY });
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    const pullMag = Math.hypot(pullOffset.x, pullOffset.y);
    if (pullMag > 16) {
      shootArrow();
    }
    setPullOffset({ x: 0, y: 0 });
  };

  const aimAngleDeg =
    isDragging && Math.hypot(pullOffset.x, pullOffset.y) > 8
      ? (Math.atan2(-pullOffset.y, -pullOffset.x) * 180) / Math.PI
      : -42;

  const handleContinueEarly = () => {
    if (gridTimerRef.current) clearTimeout(gridTimerRef.current);
    if (completeTimerRef.current) clearTimeout(completeTimerRef.current);
    onComplete?.();
  };

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts className="!px-4">
      {/* Petal burst canvas spanning the viewport */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 w-full h-full pointer-events-none z-30"
      />

      {/* Full-Viewport Expanding Pink Circle Wave -> Vibrant Crimson-Pink Graph Grid Celebration */}
      <AnimatePresence>
        {hit && (
          <motion.div
            key="crimson-grid-celebration"
            initial={{ clipPath: 'circle(0% at 64% 28%)' }}
            animate={{ clipPath: 'circle(160% at 50% 50%)' }}
            transition={{ duration: 0.72, ease: 'easeInOut' }}
            className="fixed inset-0 z-40 atmosphere-crimson-grid flex flex-col items-center justify-center px-6 py-12 text-center text-white"
          >
            {showGridTitle && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 14 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 170, damping: 16 }}
                className="max-w-xl mx-auto space-y-5"
              >
                <p className="text-xs uppercase tracking-[0.26em] text-rose-100/90 font-semibold">
                  Bullseye for {theirName}
                </p>
                <h2 className="font-serif-editorial text-4xl sm:text-6xl font-bold text-white leading-tight drop-shadow-sm">
                  {occasionTitle}
                </h2>

                {/* Animated Glowing Yellow Hand-Drawn Underline Stroke */}
                <svg
                  viewBox="0 0 280 28"
                  className="w-60 sm:w-72 h-7 mx-auto overflow-visible"
                  fill="none"
                  aria-hidden="true"
                >
                  <defs>
                    <filter id="yellowUnderlineGlow" x="-20%" y="-40%" width="140%" height="180%">
                      <feGaussianBlur stdDeviation="3.2" result="blur" />
                      <feMerge>
                        <feMergeNode in="blur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>
                  <motion.path
                    d="M8 16 Q 78 5, 142 15 T 272 11"
                    stroke="#fde047"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    filter="url(#yellowUnderlineGlow)"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.78, ease: 'easeOut' }}
                  />
                </svg>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleContinueEarly}
                    className="min-h-[48px] px-7 py-3 rounded-full bg-white hover:bg-rose-50 text-[#be123c] text-sm font-semibold inline-flex items-center gap-2 shadow-xl cursor-pointer transition-transform hover:scale-[1.02]"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Open Full-Screen Interactive Bow & Arrow Playfield (No dark box) */}
      <div className="w-full max-w-2xl mx-auto flex flex-col items-center text-center space-y-4">
        <div className="space-y-1.5">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#be123c] font-semibold">
            Cupid’s Arrow
          </p>
          <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[#5c132b]">
            Aim for the glowing heart
          </h2>
          <p className="text-xs sm:text-sm text-[#7a4b58]">
            Pull back the curved wooden bow &amp; release the feathered pink arrow.
          </p>
        </div>

        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative w-full max-w-[540px] aspect-[20/17] touch-none select-none cursor-grab active:cursor-grabbing"
        >
          <svg viewBox="0 0 400 340" className="w-full h-full overflow-visible">
            <defs>
              <radialGradient id="heart3dTarget" cx="34%" cy="30%" r="68%">
                <stop offset="0%" stopColor="#ffe4e6" />
                <stop offset="35%" stopColor="#fb7185" />
                <stop offset="78%" stopColor="#e11d48" />
                <stop offset="100%" stopColor="#9f1239" />
              </radialGradient>
              <radialGradient id="pinkTargetAura" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(244,63,94,0.52)" />
                <stop offset="55%" stopColor="rgba(251,113,133,0.22)" />
                <stop offset="100%" stopColor="rgba(244,63,94,0)" />
              </radialGradient>
              <linearGradient id="woodBowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#b45309" />
                <stop offset="50%" stopColor="#78350f" />
                <stop offset="100%" stopColor="#451a03" />
              </linearGradient>
            </defs>

            {/* Aim Trajectory Guide */}
            {isDragging && (
              <line
                x1="96"
                y1="270"
                x2={96 + Math.cos((aimAngleDeg * Math.PI) / 180) * 240}
                y2={270 + Math.sin((aimAngleDeg * Math.PI) / 180) * 240}
                stroke="rgba(190, 18, 60, 0.42)"
                strokeWidth="2.2"
                strokeDasharray="6 6"
              />
            )}

            {/* Glowing 3D Pink Heart Target at Top-Center/Right */}
            {!hit && (
              <g transform={`translate(${targetPos.x}, ${targetPos.y})`}>
                <circle cx="0" cy="0" r="64" fill="url(#pinkTargetAura)" />
                <circle
                  cx="0"
                  cy="0"
                  r="36"
                  fill="none"
                  stroke="rgba(225,29,72,0.4)"
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                />
                <path
                  d="M0 24 C -24 8, -33 -13, -17 -25 C -6 -32, 0 -21, 0 -17 C 0 -21, 6 -32, 17 -25 C 33 -13, 24 8, 0 24 Z"
                  fill="url(#heart3dTarget)"
                  stroke="#fff1f2"
                  strokeWidth="2.2"
                />
                <ellipse
                  cx="-9"
                  cy="-12"
                  rx="4.5"
                  ry="7.5"
                  transform="rotate(-24 -9 -12)"
                  fill="rgba(255,255,255,0.45)"
                />
              </g>
            )}

            {/* Realistic Curved Wooden Bow + String + Feathered Pink Arrow at Bottom-Left */}
            <g transform={`translate(96, 270) rotate(${aimAngleDeg})`}>
              {/* Bowstring */}
              <path
                d={`M -10 -52 L ${isDragging ? -34 : -10} 0 L -10 52`}
                fill="none"
                stroke="#92400e"
                strokeWidth="2"
              />
              {/* Curved Wooden Bow Limbs */}
              <path
                d="M -10 -54 C 14 -44, 28 -22, 22 0 C 28 22, 14 44, -10 54"
                fill="none"
                stroke="url(#woodBowGrad)"
                strokeWidth="8.5"
                strokeLinecap="round"
              />
              <path
                d="M -10 -54 C 14 -44, 28 -22, 22 0 C 28 22, 14 44, -10 54"
                fill="none"
                stroke="#d97706"
                strokeWidth="2.4"
                strokeLinecap="round"
                opacity="0.7"
              />
              {/* Leather Handle Grip */}
              <rect x="17" y="-10" width="9" height="20" rx="4" fill="#7c2d12" />

              {/* Nocked Feathered Pink Arrow */}
              {!arrowFlying && !hit && (
                <g transform={`translate(${isDragging ? -24 : 0}, 0)`}>
                  <line x1="-24" y1="0" x2="48" y2="0" stroke="#92400e" strokeWidth="3.2" />
                  {/* Heart-tipped arrow head */}
                  <polygon points="58,0 44,-7 47,0 44,7" fill="#e11d48" />
                  {/* Feathered Pink Fletching */}
                  <polygon points="-24,0 -34,-8 -16,-6 -12,0" fill="#fb7185" />
                  <polygon points="-24,0 -34,8 -16,6 -12,0" fill="#f43f5e" />
                </g>
              )}
            </g>

            {/* Flying Feathered Pink Arrow */}
            {arrowFlying && (
              <g transform={`translate(${arrowPos.x}, ${arrowPos.y}) rotate(${arrowPos.angle})`}>
                <line x1="-26" y1="0" x2="36" y2="0" stroke="#92400e" strokeWidth="3.2" />
                <polygon points="46,0 32,-7 35,0 32,7" fill="#e11d48" />
                <polygon points="-26,0 -36,-8 -18,-6 -14,0" fill="#fb7185" />
                <polygon points="-26,0 -36,8 -18,6 -14,0" fill="#f43f5e" />
              </g>
            )}
          </svg>
        </div>

        {!hit && (
          <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
            <span className="text-xs font-medium text-[#7a4b58]">
              {misses > 0 ? 'Almost! Pull back and aim for the glowing heart.' : 'Drag bow back or tap quick shoot'}
            </span>
            <button
              type="button"
              onClick={() => {
                const angleToHeart =
                  (Math.atan2(targetPos.y - 270, targetPos.x - 96) * 180) / Math.PI;
                shootArrow(angleToHeart);
              }}
              disabled={arrowFlying}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <Target className="w-4 h-4" aria-hidden="true" />
              <span>Quick shoot</span>
            </button>
          </div>
        )}
      </div>
    </RevealAtmosphere>
  );
}
