import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCcw, Sparkles } from 'lucide-react';
import PinGate from '../../components/reveal/PinGate.jsx';
import PostcardIntroStage from '../../components/reveal/PostcardIntroStage.jsx';
import PhotoPuzzleStage from '../../components/reveal/PhotoPuzzleStage.jsx';
import SealedLetterStage from '../../components/reveal/SealedLetterStage.jsx';
import FinalShareCard from '../../components/reveal/FinalShareCard.jsx';
import RevealAtmosphere from '../../components/reveal/RevealAtmosphere.jsx';
import { GENERATED_IMAGES } from '../../data/occasions.js';

export default function PuzzleReveal({ gift, onCreateOwn }) {
  const [pinPassed, setPinPassed] = useState(!gift?.pin);
  const [stage, setStage] = useState('postcard');

  const theirName = gift?.theirName || 'Ananya';
  const yourName = gift?.yourName || 'Rahul';
  const photo = gift?.photos?.[0]?.url || GENERATED_IMAGES.puzzle;
  const gridSize = gift?.gridSize === 4 ? 4 : 3;

  const handleReplay = () => {
    setStage('postcard');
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
      {stage === 'postcard' ? (
        <motion.div
          key="puzzle-postcard"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="w-full"
        >
          <PostcardIntroStage
            theirName={theirName}
            yourName={yourName}
            occasionLabel="Photo Puzzle"
            onContinue={() => setStage('puzzle')}
          />
        </motion.div>
      ) : stage === 'puzzle' ? (
        <motion.div
          key="puzzle-play"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="w-full"
        >
          <RevealAtmosphere variant="rose-velvet">
            <PhotoPuzzleStage
              imageUrl={photo}
              theirName={theirName}
              gridSize={gridSize}
              completeLabel="Reveal secret note"
              onComplete={() => setStage('secret')}
            />
          </RevealAtmosphere>
        </motion.div>
      ) : (
        <motion.div
          key="puzzle-secret"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full"
        >
          <RevealAtmosphere variant="plum-bokeh" withConfetti>
            <div className="w-full max-w-lg mx-auto space-y-6">
              <SealedLetterStage
                theirName={theirName}
                yourName={yourName}
                message={gift?.message}
                occasion="puzzle"
                envelopeTone="gold"
              />

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleReplay}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/15 border border-white/20 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Replay Puzzle</span>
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
        </motion.div>
      )}
    </AnimatePresence>
  );
}
