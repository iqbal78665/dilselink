import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { RotateCw } from 'lucide-react';

export default function HangingGiftTag({ theirName = 'Ananya', yourName = 'Rahul' }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const draggingRef = useRef(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 180, damping: 18, mass: 0.8 };
  const rotateX = useSpring(useTransform(mouseY, [-80, 80], [12, -12]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-80, 80], [-14, 14]), springConfig);
  const swayZ = useSpring(useTransform(mouseX, [-80, 80], [-4, 4]), springConfig);

  const handlePointerMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - (rect.left + rect.width / 2);
    const y = e.clientY - (rect.top + rect.height / 2);
    mouseX.set(Math.max(-80, Math.min(80, x)));
    mouseY.set(Math.max(-80, Math.min(80, y)));
  };

  const handlePointerLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const handleTapClick = () => {
    if (draggingRef.current) {
      draggingRef.current = false;
      return;
    }
    setIsFlipped((prev) => !prev);
  };

  const cleanTheir = theirName.trim() || 'Ananya';
  const cleanYour = yourName.trim() || 'Rahul';

  return (
    <div className="relative flex flex-col items-center select-none">
      {/* Squiggly twine string attached to top */}
      <svg
        viewBox="0 0 80 68"
        className="w-16 h-14 -mb-3 text-[var(--text-muted)] pointer-events-none z-10"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M40 2 C 33 14, 49 22, 37 33 C 27 42, 47 50, 40 64"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="40" cy="4" r="3" fill="var(--color-accent)" />
      </svg>

      {/* Draggable + Tap-to-Flip 3D Tag Container */}
      <div
        className="relative"
        style={{ perspective: '1000px' }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <motion.div
          drag
          dragSnapToOrigin
          dragElastic={0.35}
          dragTransition={{ bounceStiffness: 240, bounceDamping: 18 }}
          onDragStart={() => {
            draggingRef.current = true;
          }}
          onDragEnd={() => {
            setTimeout(() => {
              draggingRef.current = false;
            }, 60);
          }}
          whileDrag={{ scale: 1.04, cursor: 'grabbing' }}
          onClick={handleTapClick}
          role="button"
          tabIndex={0}
          aria-label="Interactive hanging gift tag. Drag to swing or tap to flip."
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setIsFlipped((prev) => !prev);
            }
          }}
          style={{
            rotateX,
            rotateY,
            rotateZ: swayZ,
            transformStyle: 'preserve-3d',
          }}
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ type: 'spring', stiffness: 170, damping: 18 }}
          className="relative w-52 sm:w-56 h-72 cursor-grab active:cursor-grabbing touch-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-2xl"
        >
          {/* FRONT FACE */}
          <div
            style={{ backfaceVisibility: 'hidden' }}
            className="absolute inset-0 kraft-paper rounded-2xl border border-[var(--border-kraft)] shadow-[0_18px_36px_-14px_rgba(15,23,42,0.32)] p-5 flex flex-col justify-between"
          >
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full bg-[var(--bg-page)] border-4 border-[var(--color-accent)] shadow-inner mb-3" />
              <div className="w-full border-t border-dashed border-[var(--border-kraft)]" />
            </div>

            <div className="my-auto text-center space-y-2 px-1">
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--text-muted)]">
                A Keepsake Tag
              </p>
              <p className="font-handwritten text-3xl sm:text-[34px] leading-tight text-[var(--text-main)] break-words">
                FOR {cleanTheir}
              </p>
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="h-px w-6 bg-[var(--border-kraft)]" />
                <span className="text-[var(--color-primary-text)] text-xs" aria-hidden="true">
                  ♥
                </span>
                <span className="h-px w-6 bg-[var(--border-kraft)]" />
              </div>
              <p className="font-handwritten text-xl text-[var(--text-kraft-sub)] break-words">
                with love, {cleanYour}
              </p>
            </div>

            <div className="pt-2 border-t border-dashed border-[var(--border-kraft)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>Drag or tap</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-text)]">
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                Flip tag
              </span>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            style={{
              backfaceVisibility: 'hidden',
              transform: 'rotateY(180deg)',
            }}
            className="absolute inset-0 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-main)] shadow-[0_18px_36px_-14px_rgba(15,23,42,0.32)] p-5 flex flex-col justify-between"
          >
            <div className="flex flex-col items-center">
              <div className="w-6 h-6 rounded-full bg-[var(--bg-page)] border-4 border-[var(--color-accent)] shadow-inner mb-3" />
              <div className="w-full border-t border-dashed border-[var(--border-main)]" />
            </div>

            <div className="my-auto text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full border-2 border-dashed border-[var(--color-primary-text)]/60 flex items-center justify-center rotate-[-8deg]">
                <span className="font-serif-editorial text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary-text)]">
                  Sealed
                </span>
              </div>
              <p className="font-handwritten text-2xl text-[var(--text-main)] leading-snug">
                Made for {cleanTheir} — open slowly ✨
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Inside: a secret PIN, a mini game, your photos &amp; a wax-sealed note from {cleanYour}.
              </p>
            </div>

            <div className="pt-2 border-t border-dashed border-[var(--border-main)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
              <span>100% Free Link</span>
              <span className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary-text)]">
                <RotateCw className="w-3 h-3" aria-hidden="true" />
                Flip back
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
