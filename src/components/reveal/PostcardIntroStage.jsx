import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Gift, Volume2 } from 'lucide-react';
import RevealAtmosphere from './RevealAtmosphere.jsx';
import {
  playCelebrationChime,
  setSoundMuted,
  startAmbientMelody,
  unlockAudio,
} from '../../utils/soundEffects.js';

/**
 * Full-viewport Blush-Peach Glow airmail postcard intro.
 */
export default function PostcardIntroStage({
  theirName = 'Ananya',
  yourName = 'Rahul',
  occasionLabel = 'Special Keepsake',
  onContinue,
}) {
  const handleOpenWithSound = () => {
    setSoundMuted(false);
    unlockAudio();
    startAmbientMelody();
    playCelebrationChime();
    onContinue?.();
  };

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      <motion.div
        initial={{ opacity: 0, y: 22, rotate: -1.4 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 170, damping: 18 }}
        className="w-full max-w-xl mx-auto rounded-2xl bg-[#fffdf7] text-[#1c1619] border border-[#e5d5c3] shadow-[0_30px_60px_-18px_rgba(126,29,75,0.28)] overflow-hidden"
      >
        {/* Top Vintage Airmail Striped Trim */}
        <div className="vintage-postcard-border h-3 w-full" aria-hidden="true" />

        <div className="p-6 sm:p-9 relative">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-dashed border-[#dcc9b5]">
            <div className="text-left space-y-1.5">
              <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#be123c]">
                Airmail Keepsake · {occasionLabel}
              </p>
              <h2 className="font-handwritten text-4xl sm:text-5xl font-bold text-[#1c1619] leading-none">
                TO {theirName}…
              </h2>
            </div>

            {/* Gift-Box Postage Stamp + Circular TODAY Postmark */}
            <div className="relative shrink-0 pt-1 pr-1">
              <div className="w-[74px] h-[88px] rounded-md bg-[#fff1f2] border-2 border-dashed border-[#e11d48]/65 flex flex-col items-center justify-center p-1.5 shadow-sm rotate-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#f43f5e] to-[#be123c] flex items-center justify-center text-white shadow-xs">
                  <Gift className="w-5 h-5 text-amber-200" aria-hidden="true" />
                </div>
                <span className="font-serif-editorial text-[9px] font-bold uppercase tracking-widest text-[#9f1239] mt-1.5">
                  DilSe
                </span>
              </div>

              {/* Circular TODAY Postmark Stamp */}
              <div
                aria-hidden="true"
                className="absolute -left-9 top-4 w-16 h-16 rounded-full border-2 border-dashed border-[#1d4ed8]/45 bg-[#fffdf7]/70 flex items-center justify-center -rotate-12 pointer-events-none"
              >
                <div className="text-center leading-tight">
                  <span className="block text-[7px] font-bold uppercase tracking-widest text-[#1d4ed8]/75">
                    POSTMARK
                  </span>
                  <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#be123c]/85">
                    TODAY
                  </span>
                  <span className="block text-[7px] font-semibold uppercase tracking-widest text-[#1d4ed8]/75">
                    100% LOVE
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Handwritten Caveat Message + Address Lines */}
          <div className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center text-left">
            <div className="sm:col-span-7 space-y-3">
              <p className="font-handwritten text-[26px] sm:text-[30px] leading-snug text-[#1c1619]">
                Open it with the sound on ✨
              </p>
              <p className="text-sm text-[#5c4650] leading-relaxed">
                {yourName} tucked an interactive keepsake inside just for you. Take your time with every tap.
              </p>
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9f1239]">
                <Volume2 className="w-3.5 h-3.5 text-[#e11d48]" aria-hidden="true" />
                <span>Gentle music box audio unlocks on tap</span>
              </p>
            </div>

            <div className="sm:col-span-5 sm:border-l sm:border-[#e6d8cc] sm:pl-5 space-y-3 text-xs text-[#6f5e63]">
              <div className="border-b border-[#e6d8cc] pb-1.5">
                <span className="uppercase tracking-wider text-[10px] block text-[#9a4d04]">
                  Delivered From
                </span>
                <span className="font-handwritten text-2xl text-[#1c1619]">{yourName}</span>
              </div>
              <div className="border-b border-[#e6d8cc] pb-1.5">
                <span className="uppercase tracking-wider text-[10px] block text-[#9a4d04]">
                  Contents
                </span>
                <span className="text-xs font-medium text-[#1c1619]">
                  Interactive story &amp; keepsake note
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenWithSound}
            className="w-full min-h-[52px] px-7 py-3.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] active:scale-[0.98] text-white text-sm sm:text-base font-semibold inline-flex items-center justify-center gap-2 shadow-[0_14px_28px_-8px_rgba(225,29,72,0.45)] cursor-pointer transition-all"
          >
            <span>Open your gift</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Bottom Vintage Airmail Striped Trim */}
        <div className="vintage-postcard-border h-2.5 w-full" aria-hidden="true" />
      </motion.div>
    </RevealAtmosphere>
  );
}
