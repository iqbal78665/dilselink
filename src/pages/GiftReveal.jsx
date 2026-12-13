import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Gift, Heart, Plus, Sparkles, Volume2, VolumeX } from 'lucide-react';
import PinGate from '../components/reveal/PinGate.jsx';
import BowArrowStage from '../components/reveal/BowArrowStage.jsx';
import HeartTreeStage from '../components/reveal/HeartTreeStage.jsx';
import SealedLetterStage from '../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../components/reveal/FinalShareCard.jsx';
import PhotoPuzzleStage from '../components/reveal/PhotoPuzzleStage.jsx';
import MemoryGalleryStage from '../components/reveal/MemoryGalleryStage.jsx';
import RevealAtmosphere from '../components/reveal/RevealAtmosphere.jsx';
import InteractiveCandleDemo from '../components/InteractiveCandleDemo.jsx';
import BirthdayReveal from '../occasions/birthday/BirthdayReveal.jsx';
import GirlfriendReveal from '../occasions/girlfriend/GirlfriendReveal.jsx';
import PuzzleReveal from '../occasions/puzzle/PuzzleReveal.jsx';
import AnniversaryReveal from '../occasions/anniversary/AnniversaryReveal.jsx';
import ApologyReveal from '../occasions/apology/ApologyReveal.jsx';
import BestFriendReveal from '../occasions/extras/BestFriendReveal.jsx';
import ProposalReveal from '../occasions/extras/ProposalReveal.jsx';
import {
  startAmbientMelody,
  stopAmbientMelody,
  subscribeSoundState,
  toggleSoundMute,
  unlockAudio,
} from '../utils/soundEffects.js';

const DEDICATED_OCCASIONS = new Set([
  'birthday',
  'girlfriend',
  'puzzle',
  'anniversary',
  'apology',
  'bestfriend',
  'proposal',
]);

export default function GiftReveal({ gift, onCreateOwn }) {
  const [unwrapped, setUnwrapped] = useState(false);
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIndex, setStageIndex] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const unsub = subscribeSoundState(setMuted);
    return () => {
      unsub();
      stopAmbientMelody();
    };
  }, []);

  const isDedicated = DEDICATED_OCCASIONS.has(gift?.occasion);

  const stages = useMemo(() => {
    const list =
      Array.isArray(gift?.stages) && gift.stages.length > 0
        ? gift.stages
        : ['tree', 'letter'];
    return list;
  }, [gift]);

  const currentStage = stages[stageIndex] || 'letter';

  const advanceStage = () => {
    if (stageIndex < stages.length - 1) {
      setStageIndex((i) => i + 1);
    }
  };

  const restartGift = () => {
    setStageIndex(0);
    setPinPassed(!gift?.pin);
    setUnwrapped(false);
  };

  const handleUnwrap = () => {
    unlockAudio();
    startAmbientMelody();
    setUnwrapped(true);
  };

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';

  return (
    <div className="min-h-[100dvh] w-full relative overflow-x-hidden flex flex-col">
      {/* Compact Frosted Top Bar floating over full-bleed atmospheres */}
      <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 h-14 flex items-center justify-between gap-2 bg-[#190e1a]/45 backdrop-blur-md border-b border-white/15 text-white">
        <button
          type="button"
          onClick={onCreateOwn}
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-serif-editorial font-semibold text-white hover:text-amber-200 cursor-pointer shrink-0 px-1"
        >
          <Heart className="w-4 h-4 text-[#fbbf24] fill-[#e11d48]" aria-hidden="true" />
          <span>
            DilSe<span className="text-[#fbbf24]">Link</span>
          </span>
        </button>

        {unwrapped && pinPassed && !isDedicated && (
          <div className="hidden sm:flex items-center gap-1.5">
            {stages.map((s, idx) => (
              <span
                key={`${s}-${idx}`}
                className={`h-1.5 rounded-full transition-all ${
                  idx === stageIndex
                    ? 'w-6 bg-[#e11d48]'
                    : idx < stageIndex
                    ? 'w-3 bg-[#fbbf24]'
                    : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleSoundMute}
            aria-label={muted ? 'Turn sound on' : 'Mute sound'}
            className="min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-medium text-white inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            {muted ? (
              <>
                <VolumeX className="w-4 h-4 text-rose-100" aria-hidden="true" />
                <span className="hidden sm:inline">Sound Off</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#fbbf24]" aria-hidden="true" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onCreateOwn}
            className="min-h-[44px] px-3 sm:px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-medium text-white inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Make your own</span>
          </button>
        </div>
      </header>

      {/* Edge-to-Edge Full-Viewport Reveal Stage */}
      <main className="flex-1 w-full min-h-[100dvh]">
        <AnimatePresence mode="wait">
          {!unwrapped ? (
            <motion.div
              key="unwrap-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <RevealAtmosphere variant="blush-peach" withFloatingHearts>
                <div className="w-full max-w-md mx-auto text-center space-y-6">
                  <p className="text-xs uppercase tracking-[0.24em] text-[#be123c] font-semibold">
                    A surprise for {theirName}
                  </p>
                  <h1 className="font-serif-editorial text-3xl sm:text-5xl font-semibold text-[#5c132b] leading-tight">
                    {yourName} made something special for you
                  </h1>

                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-[#fffdf9] to-[#ffe4e6] border-2 border-[#f43f5e]/35 flex items-center justify-center shadow-[0_24px_50px_-12px_rgba(225,29,72,0.35)]"
                  >
                    <Gift className="w-14 h-14 text-[#e11d48]" aria-hidden="true" />
                  </motion.div>

                  <p className="font-handwritten text-3xl text-[#9f1239]">
                    with love, {yourName}
                  </p>

                  <button
                    type="button"
                    onClick={handleUnwrap}
                    className="min-h-[54px] px-9 py-3.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] active:scale-[0.98] text-white text-base font-semibold inline-flex items-center gap-2 shadow-[0_20px_34px_-10px_rgba(225,29,72,0.45)] transition-all cursor-pointer"
                  >
                    <span>Unwrap it</span>
                    <Sparkles className="w-4 h-4 text-amber-200" aria-hidden="true" />
                  </button>
                </div>
              </RevealAtmosphere>
            </motion.div>
          ) : gift?.occasion === 'birthday' ? (
            <BirthdayReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'girlfriend' ? (
            <GirlfriendReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'puzzle' ? (
            <PuzzleReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'anniversary' ? (
            <AnniversaryReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'apology' ? (
            <ApologyReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'bestfriend' ? (
            <BestFriendReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : gift?.occasion === 'proposal' ? (
            <ProposalReveal gift={gift} onCreateOwn={onCreateOwn} />
          ) : !pinPassed ? (
            <motion.div
              key="pin-gate"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              <PinGate
                pin={gift.pin}
                pinHint={gift.pinHint}
                theirName={theirName}
                onUnlock={() => setPinPassed(true)}
              />
            </motion.div>
          ) : (
            <motion.div
              key={`${currentStage}-${stageIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full"
            >
              {currentStage === 'bow' && (
                <BowArrowStage theirName={theirName} onComplete={advanceStage} />
              )}
              {currentStage === 'candle' && (
                <RevealAtmosphere variant="plum-bokeh" withConfetti>
                  <div className="w-full max-w-md mx-auto space-y-4 text-center">
                    <InteractiveCandleDemo
                      recipientName={theirName}
                      compact
                      onWishComplete={advanceStage}
                    />
                    <button
                      type="button"
                      onClick={advanceStage}
                      className="min-h-[44px] px-4 py-2 text-xs text-slate-200 hover:text-white underline underline-offset-4 cursor-pointer"
                    >
                      Continue to next keepsake →
                    </button>
                  </div>
                </RevealAtmosphere>
              )}
              {currentStage === 'puzzle' && (
                <RevealAtmosphere variant="rose-velvet">
                  <PhotoPuzzleStage
                    imageUrl={gift?.photos?.[0]?.url}
                    theirName={theirName}
                    onComplete={advanceStage}
                  />
                </RevealAtmosphere>
              )}
              {currentStage === 'gallery' && (
                <RevealAtmosphere variant="blush-peach" withFloatingHearts>
                  <MemoryGalleryStage
                    photos={gift?.photos}
                    theirName={theirName}
                    onComplete={advanceStage}
                  />
                </RevealAtmosphere>
              )}
              {currentStage === 'tree' && (
                <HeartTreeStage theirName={theirName} onComplete={advanceStage} />
              )}
              {currentStage === 'letter' && (
                <RevealAtmosphere variant="plum-bokeh" withConfetti>
                  <div className="w-full max-w-lg mx-auto space-y-6">
                    <SealedLetterStage
                      theirName={theirName}
                      yourName={yourName}
                      message={gift?.message}
                      occasion={gift?.occasion}
                      proposalQuestion={gift?.proposalQuestion}
                      envelopeTone="gold"
                      onRestart={restartGift}
                    />
                    <FinalShareCard gift={gift} />
                  </div>
                </RevealAtmosphere>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
