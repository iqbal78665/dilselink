import React, { useEffect, useRef } from 'react';
import { motion } from 'motion/react';

const FLOATING_HEARTS = [
  { left: '8%', top: '14%', size: 18, delay: 0, dur: 6.5, color: 'rgba(244, 63, 94, 0.24)' },
  { left: '19%', top: '76%', size: 14, delay: 1.2, dur: 7.2, color: 'rgba(225, 29, 72, 0.2)' },
  { left: '34%', top: '22%', size: 12, delay: 2.1, dur: 5.8, color: 'rgba(251, 113, 133, 0.28)' },
  { left: '66%', top: '18%', size: 16, delay: 0.6, dur: 6.8, color: 'rgba(244, 63, 94, 0.22)' },
  { left: '82%', top: '68%', size: 20, delay: 1.8, dur: 7.5, color: 'rgba(217, 119, 6, 0.2)' },
  { left: '90%', top: '28%', size: 14, delay: 0.9, dur: 6.0, color: 'rgba(225, 29, 72, 0.22)' },
  { left: '14%', top: '48%', size: 15, delay: 2.8, dur: 6.9, color: 'rgba(251, 146, 60, 0.24)' },
  { left: '75%', top: '84%', size: 16, delay: 1.5, dur: 6.3, color: 'rgba(244, 63, 94, 0.22)' },
];

const BOKEH_ORBS = [
  { left: '10%', top: '16%', size: 84, color: 'rgba(244, 114, 182, 0.14)', delay: 0 },
  { left: '78%', top: '14%', size: 110, color: 'rgba(251, 191, 36, 0.12)', delay: 0.8 },
  { left: '24%', top: '72%', size: 96, color: 'rgba(244, 63, 94, 0.14)', delay: 1.4 },
  { left: '84%', top: '68%', size: 78, color: 'rgba(253, 224, 71, 0.12)', delay: 0.4 },
  { left: '52%', top: '8%', size: 64, color: 'rgba(251, 113, 133, 0.13)', delay: 1.9 },
];

const SKY_TWINKLES = [
  { left: '12%', top: '11%', size: 2.5, delay: 0.2 },
  { left: '27%', top: '24%', size: 2, delay: 1.1 },
  { left: '42%', top: '14%', size: 3, delay: 0.6 },
  { left: '61%', top: '19%', size: 2, delay: 1.5 },
  { left: '74%', top: '10%', size: 2.5, delay: 0.3 },
  { left: '88%', top: '27%', size: 3, delay: 1.2 },
  { left: '15%', top: '62%', size: 2, delay: 0.9 },
  { left: '33%', top: '82%', size: 2.5, delay: 1.7 },
  { left: '68%', top: '74%', size: 2, delay: 0.5 },
  { left: '89%', top: '86%', size: 2.5, delay: 1.4 },
];

function AmbientConfetti({ palette = ['#f43f5e', '#fbbf24', '#f472b6', '#fde68a', '#ffffff'] }) {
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
    const items = Array.from({ length: 32 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: 0.55 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.45,
      size: 4 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.04,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.35 + Math.random() * 0.4,
    }));

    let raf;
    const tick = () => {
      const cw = canvas.clientWidth || 375;
      const ch = canvas.clientHeight || 720;
      ctx.clearRect(0, 0, cw, ch);
      items.forEach((p) => {
        p.y += p.vy;
        p.x += p.vx + Math.sin(p.y * 0.02) * 0.3;
        p.rot += p.vr;
        if (p.y > ch + 12) {
          p.y = -12;
          p.x = Math.random() * cw;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [palette]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}

/**
 * Full-viewport (`min-h-[100dvh] w-full`) immersive reveal scene shell.
 * Variants: 'blush-peach' | 'crimson-grid' | 'plum-bokeh' | 'royal-cobalt' | 'sunlit-sky' | 'rose-velvet'
 */
export default function RevealAtmosphere({
  variant = 'blush-peach',
  withFloatingHearts = false,
  withSunburst = false,
  withConfetti = false,
  confettiPalette,
  className = '',
  children,
}) {
  const variantClass =
    variant === 'crimson-grid'
      ? 'atmosphere-crimson-grid text-white'
      : variant === 'plum-bokeh'
      ? 'atmosphere-plum-bokeh text-white'
      : variant === 'royal-cobalt'
      ? 'atmosphere-royal-cobalt text-white'
      : variant === 'sunlit-sky'
      ? 'atmosphere-sunlit-sky text-[#0f172a]'
      : variant === 'rose-velvet'
      ? 'atmosphere-rose-velvet text-white'
      : 'atmosphere-blush-peach text-[#1c1619]';

  const showBokeh = variant === 'plum-bokeh' || variant === 'royal-cobalt' || variant === 'rose-velvet';

  return (
    <section
      className={`min-h-[100dvh] w-full relative overflow-hidden flex flex-col items-center justify-center px-4 pt-20 pb-12 sm:px-8 ${variantClass} ${className}`}
    >
      {/* Golden-cream sunburst rays behind Heart Tree */}
      {withSunburst && (
        <motion.div
          aria-hidden="true"
          animate={{ rotate: [0, 360] }}
          transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
          className="sunburst-rays absolute w-[150vmax] h-[150vmax] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 opacity-90"
        />
      )}

      {/* Warm Floating Hearts for Blush-Peach & Rose stages */}
      {withFloatingHearts && (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {FLOATING_HEARTS.map((h, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 24"
              style={{
                position: 'absolute',
                left: h.left,
                top: h.top,
                width: `${h.size}px`,
                height: `${h.size}px`,
              }}
              animate={{
                y: [0, -18, 0],
                opacity: [0.45, 0.9, 0.45],
                rotate: [-6, 6, -6],
              }}
              transition={{
                duration: h.dur,
                repeat: Infinity,
                delay: h.delay,
                ease: 'easeInOut',
              }}
            >
              <path
                d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
                fill={h.color}
              />
            </motion.svg>
          ))}
        </div>
      )}

      {/* Twinkling Bokeh & Stars for Dark Atmospheric Skies */}
      {showBokeh && (
        <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {BOKEH_ORBS.map((orb, idx) => (
            <motion.span
              key={`orb-${idx}`}
              className="absolute rounded-full blur-2xl"
              style={{
                left: orb.left,
                top: orb.top,
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                backgroundColor: orb.color,
              }}
              animate={{ scale: [1, 1.18, 1], opacity: [0.45, 0.85, 0.45] }}
              transition={{ duration: 5 + idx, repeat: Infinity, delay: orb.delay }}
            />
          ))}
          {SKY_TWINKLES.map((star, idx) => (
            <motion.span
              key={`star-${idx}`}
              className="absolute rounded-full bg-amber-100"
              style={{
                left: star.left,
                top: star.top,
                width: `${star.size}px`,
                height: `${star.size}px`,
              }}
              animate={{ opacity: [0.2, 0.95, 0.2] }}
              transition={{ duration: 2.4 + (idx % 3) * 0.5, repeat: Infinity, delay: star.delay }}
            />
          ))}
        </div>
      )}

      {/* Gentle Falling Confetti */}
      {withConfetti && <AmbientConfetti palette={confettiPalette} />}

      {/* Centered Content Layer */}
      <div className="relative z-10 w-full flex flex-col items-center justify-center">
        {children}
      </div>
    </section>
  );
}
