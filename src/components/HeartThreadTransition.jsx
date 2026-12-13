import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

/**
 * Full-screen cursive crimson/rose thread loader transition.
 * Draws a continuous line across the viewport that loops into a heart in the center.
 */
export default function HeartThreadTransition({ active, label = 'Preparing keepsake…' }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="heart-thread-loader"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          aria-live="polite"
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-[var(--bg-page)]/96 backdrop-blur-md px-6 select-none pointer-events-auto"
        >
          <div className="w-full max-w-md flex flex-col items-center">
            <svg
              viewBox="0 0 420 180"
              className="w-full h-auto max-h-[180px]"
              fill="none"
              aria-hidden="true"
            >
              {/* Subtle dotted guide track */}
              <path
                d="M10 112 C 75 112, 118 140, 160 110 C 184 92, 178 48, 200 56 C 210 60, 210 72, 210 78 C 210 72, 210 60, 220 56 C 242 48, 236 92, 260 110 C 302 140, 345 112, 410 112"
                stroke="var(--border-main)"
                strokeWidth="2"
                strokeDasharray="4 6"
                strokeLinecap="round"
              />
              {/* Animated continuous heart-loop cursive stroke */}
              <motion.path
                d="M10 112 C 78 112, 128 144, 172 104 C 194 84, 176 42, 202 48 C 210 50, 210 64, 210 72 C 210 64, 210 50, 218 48 C 244 42, 226 84, 248 104 C 292 144, 342 112, 410 112"
                stroke="#e11d48"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0.6 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.72, ease: 'easeInOut' }}
              />
              {/* Center drawn heart that blooms as the loop passes */}
              <motion.path
                d="M210 108 C 184 89, 174 68, 189 55 C 199 47, 208 55, 210 62 C 212 55, 221 47, 231 55 C 246 68, 236 89, 210 108 Z"
                fill="rgba(225, 29, 72, 0.14)"
                stroke="#e11d48"
                strokeWidth="3"
                strokeLinejoin="round"
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.25, duration: 0.4, ease: 'easeOut' }}
                style={{ originX: '210px', originY: '80px' }}
              />
            </svg>

            <motion.p
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.14 }}
              className="font-handwritten text-2xl sm:text-3xl text-[var(--color-primary-text)] mt-1"
            >
              {label}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
