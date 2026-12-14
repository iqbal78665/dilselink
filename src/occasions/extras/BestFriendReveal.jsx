import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Award, Check, RotateCcw, Sparkles } from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import BowArrowStage from '../../components/reveal/BowArrowStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { playCelebrationChime, playPinTap } from '../../utils/soundEffects.js';

function FriendshipQuizStage({ gift, onContinue }) {
  const options =
    Array.isArray(gift?.quizOptions) && gift.quizOptions.length > 0
      ? gift.quizOptions
      : ['Iced coffee & gossip', 'A calm 8-hour nap', 'Ignoring all problems'];
  const correctIdx = typeof gift?.quizAnswerIndex === 'number' ? gift.quizAnswerIndex : 0;

  const [picked, setPicked] = useState(null);

  return (
    <RevealAtmosphere variant="plum-bokeh" withConfetti>
      <div className="w-full max-w-md mx-auto rounded-3xl bg-white/10 backdrop-blur-md border border-white/20 p-6 sm:p-8 text-center shadow-2xl space-y-5 text-white">
        <p className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
          Bestie Vibe Check
        </p>
        <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-white">
          {gift?.quizQuestion || 'What is our default emergency cure?'}
        </h2>

        <div className="space-y-2.5 text-left">
          {options.map((opt, idx) => {
            const isSelected = picked === idx;
            const isCorrect = idx === correctIdx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  setPicked(idx);
                  if (idx === correctIdx) {
                    playCelebrationChime();
                  } else {
                    playPinTap();
                  }
                }}
                className={`w-full min-h-[46px] px-4 py-2.5 rounded-2xl border text-sm font-medium flex items-center justify-between transition-colors cursor-pointer ${
                  picked === null
                    ? 'bg-white/10 border-white/20 text-white hover:bg-white/15'
                    : isCorrect
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100'
                    : isSelected
                    ? 'bg-[#e11d48]/40 border-amber-300/60 text-amber-100'
                    : 'bg-white/5 border-white/10 text-[#d6cbd4]'
                }`}
              >
                <span>{opt}</span>
                {picked !== null && isCorrect && (
                  <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div className="space-y-3 pt-1">
            <p className="text-xs text-amber-200">
              {picked === correctIdx
                ? 'Obviously! 10/10 bestie instincts ✨'
                : 'Close enough—either way we are unstoppable!'}
            </p>
            <button
              type="button"
              onClick={onContinue}
              className="min-h-[48px] px-7 py-2.5 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-lg"
            >
              <span>See your trophies</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </RevealAtmosphere>
  );
}

export default function BestFriendReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stageIdx, setStageIdx] = useState(0);
  const stages = ['postcard', 'bow', 'quiz', 'wall', 'letter'];
  const current = stages[stageIdx] || 'letter';

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';
  const awards =
    Array.isArray(gift?.insideJokes) && gift.insideJokes.length > 0
      ? gift.insideJokes
      : ['Certified 2 AM Voice Note Listener', 'Chai & Gossip Co-Founder'];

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
            occasionLabel="Best Friend Capsule"
            onContinue={() => setStageIdx(1)}
          />
        )}
        {current === 'bow' && (
          <BowArrowStage
            theirName={theirName}
            occasionTitle="Always My Best Friend"
            onComplete={() => setStageIdx(2)}
          />
        )}
        {current === 'quiz' && (
          <FriendshipQuizStage gift={gift} onContinue={() => setStageIdx(3)} />
        )}
        {current === 'wall' && (
          <RevealAtmosphere variant="blush-peach" withFloatingHearts>
            <div className="w-full max-w-lg mx-auto space-y-6">
              <div className="rounded-3xl bg-[#fffdf9]/95 border border-[#f3d0df] p-6 text-center shadow-xl text-[#1c1619]">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#9a4d04] font-semibold mb-1.5">
                  Official Superlative Awards
                </p>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[#1c1619] mb-4">
                  Awarded to {theirName}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {awards.map((award, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl bg-[#fff5f0] border border-[#fad4c8] p-3 flex items-center gap-2.5 text-left"
                    >
                      <div className="w-8 h-8 rounded-xl bg-[#fce7f3] text-[#d97706] flex items-center justify-center shrink-0">
                        <Award className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-[#1c1619]">{award}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="text-center">
                <button
                  type="button"
                  onClick={() => setStageIdx(4)}
                  className="min-h-[48px] px-7 py-3 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-sm font-semibold inline-flex items-center gap-2 shadow-lg cursor-pointer"
                >
                  <span>Continue to your thank-you letter</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </RevealAtmosphere>
        )}
        {current === 'letter' && (
          <RevealAtmosphere variant="plum-bokeh" withConfetti>
            <div className="w-full max-w-lg mx-auto space-y-6">
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="bestfriend"
                envelopeTone="gold"
              />
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReplay}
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
          </RevealAtmosphere>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
