import React from 'react';
import { motion } from 'motion/react';
import { Sparkles } from 'lucide-react';

const STARS = [
  { top: '12%', left: '16%', size: 2, delay: 0 },
  { top: '20%', left: '78%', size: 3, delay: 0.6 },
  { top: '34%', left: '24%', size: 2, delay: 1.1 },
  { top: '26%', left: '62%', size: 2, delay: 0.3 },
  { top: '68%', left: '18%', size: 2.5, delay: 0.9 },
  { top: '76%', left: '82%', size: 2, delay: 0.4 },
  { top: '84%', left: '34%', size: 3, delay: 1.4 },
];

export default function PhonePreviewMockup({
  theirName = 'Ananya',
  yourName = 'Rahul',
  onUnwrapPreview,
}) {
  const cleanTheir = theirName.trim() || 'Ananya';
  const cleanYour = yourName.trim() || 'Rahul';

  return (
    <div className="relative mx-auto w-[240px] sm:w-[258px]">
      {/* Phone chassis */}
      <div className="rounded-[2.3rem] p-2.5 bg-[#1e1726] shadow-[0_24px_48px_-14px_rgba(18,14,22,0.5)] border border-[#3a2b42]">
        {/* Screen */}
        <div className="relative rounded-[1.8rem] bg-[#120e16] text-white overflow-hidden px-5 pt-4 pb-6 min-h-[380px] flex flex-col justify-between">
          {/* Dynamic notch */}
          <div className="mx-auto w-20 h-4 rounded-full bg-[#1e1726] mb-3" />

          {/* Starfield */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            {STARS.map((star, idx) => (
              <motion.span
                key={idx}
                className="absolute rounded-full bg-[#f59e0b]"
                style={{
                  top: star.top,
                  left: star.left,
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                }}
                animate={{ opacity: [0.3, 0.95, 0.3] }}
                transition={{
                  duration: 2.6,
                  repeat: Infinity,
                  delay: star.delay,
                  ease: 'easeInOut',
                }}
              />
            ))}
            <div
              className="absolute inset-x-0 top-1/3 h-36 rounded-full blur-2xl opacity-35"
              style={{
                background:
                  'radial-gradient(circle, rgba(126,29,75,0.85) 0%, rgba(217,119,6,0.4) 55%, transparent 75%)',
              }}
            />
          </div>

          {/* Copy */}
          <div className="relative z-10 text-center space-y-2 mt-2">
            <p className="text-[10px] tracking-[0.22em] uppercase text-amber-200/90 font-semibold">
              A surprise for {cleanTheir}
            </p>
            <h3 className="font-serif-editorial text-xl font-medium text-white leading-snug">
              Made just for you
            </h3>
          </div>

          {/* Glowing Royal Velvet Gift Box SVG */}
          <div className="relative z-10 my-4 flex items-center justify-center">
            <motion.div
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <div className="w-24 h-24 rounded-full bg-[#7e1d4b]/35 blur-xl absolute inset-0 m-auto" />
              <svg
                viewBox="0 0 96 96"
                className="w-24 h-24 relative drop-shadow-[0_10px_18px_rgba(126,29,75,0.45)]"
                fill="none"
                aria-hidden="true"
              >
                <rect x="20" y="42" width="56" height="38" rx="6" fill="#7e1d4b" />
                <rect x="16" y="32" width="64" height="14" rx="4" fill="#a63268" />
                <rect x="43" y="32" width="10" height="48" fill="#f59e0b" />
                <rect x="16" y="36" width="64" height="6" fill="#d97706" />
                <path
                  d="M48 32C40 19 26 20 26 27C26 32 37 34 48 32Z"
                  fill="#f59e0b"
                />
                <path
                  d="M48 32C56 19 70 20 70 27C70 32 59 34 48 32Z"
                  fill="#fcd34d"
                />
              </svg>
            </motion.div>
          </div>

          {/* Unwrap CTA */}
          <div className="relative z-10 text-center space-y-2.5">
            <p className="font-handwritten text-lg text-amber-200">
              from {cleanYour}
            </p>
            <button
              type="button"
              onClick={onUnwrapPreview}
              className="w-full min-h-[44px] px-4 py-2 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] active:scale-[0.98] text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center justify-center gap-1.5 shadow-lg transition-all cursor-pointer"
            >
              <span>Unwrap it</span>
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
