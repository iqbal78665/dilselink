import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';
import { playWaxSealBreak } from '../../utils/soundEffects.js';

const WARM_KEYWORDS = /\b(love|forever|always|home|smile|peace|heart|happy|thank|sorry|promise|best|special)\b/gi;

function HighlightedLetterText({ text }) {
  const parts = useMemo(() => {
    const out = [];
    let lastIndex = 0;
    const regex = new RegExp(WARM_KEYWORDS.source, 'gi');
    let match;
    let count = 0;
    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        out.push({ type: 'text', value: text.slice(lastIndex, match.index) });
      }
      out.push({
        type: 'highlight',
        value: match[0],
        tone: count % 3 === 0 ? 'marker-gold' : count % 3 === 1 ? 'marker-pink' : 'marker-peach',
      });
      count += 1;
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < text.length) {
      out.push({ type: 'text', value: text.slice(lastIndex) });
    }
    return out;
  }, [text]);

  return (
    <>
      {parts.map((part, idx) =>
        part.type === 'highlight' ? (
          <span key={idx} className={part.tone}>
            {part.value}
          </span>
        ) : (
          <React.Fragment key={idx}>{part.value}</React.Fragment>
        )
      )}
    </>
  );
}

const SEAL_BURST = [
  { x: -62, y: -56, color: '#f43f5e' },
  { x: 58, y: -62, color: '#fbbf24' },
  { x: -78, y: 12, color: '#fb7185' },
  { x: 76, y: 8, color: '#fde047' },
  { x: -34, y: -82, color: '#f472b6' },
  { x: 32, y: -84, color: '#fb923c' },
];

export default function SealedLetterStage({
  theirName = 'Ananya',
  yourName = 'Rahul',
  message = '',
  occasion = 'birthday',
  proposalQuestion = '',
  envelopeTone = 'kraft',
  sealLabel = '',
  onRestart,
}) {
  const [openingAnim, setOpeningAnim] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [displayedCount, setDisplayedCount] = useState(0);
  const [answeredYes, setAnsweredYes] = useState(false);

  const fullText =
    message.trim() ||
    `Dear ${theirName}, I tucked this note inside a quiet corner of the internet so you always remember how deeply you are loved and appreciated.`;

  useEffect(() => {
    if (!isOpened) return;
    if (displayedCount >= fullText.length) return;
    const timer = setTimeout(() => {
      setDisplayedCount((c) => Math.min(fullText.length, c + 2));
    }, 22);
    return () => clearTimeout(timer);
  }, [isOpened, displayedCount, fullText]);

  const isFinishedTyping = displayedCount >= fullText.length;
  const isGold = envelopeTone === 'gold';
  const isCrimson = envelopeTone === 'crimson';

  const handleBreakSeal = () => {
    if (openingAnim || isOpened) return;
    playWaxSealBreak();
    setOpeningAnim(true);
    setTimeout(() => {
      setIsOpened(true);
    }, 520);
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.div
            key="envelope"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -12 }}
            className="text-center"
          >
            <p className="text-[11px] uppercase tracking-[0.22em] text-amber-200 font-semibold mb-1.5">
              Sealed Envelope
            </p>
            <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-white mb-6">
              A wax-sealed letter for {theirName}
            </h2>

            {/* 3D Shaded Folded Envelope */}
            <button
              type="button"
              onClick={handleBreakSeal}
              aria-label="Tap the wax seal to open your letter"
              className={`group relative mx-auto w-full max-w-[360px] aspect-[4/3] rounded-2xl border shadow-[0_28px_56px_-14px_rgba(0,0,0,0.55)] overflow-visible cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition-transform hover:-translate-y-1 active:scale-[0.99] ${
                isCrimson
                  ? 'bg-gradient-to-br from-[#be123c] via-[#9f1239] to-[#6b0f26] border-[#fbbf24]/75 text-white'
                  : isGold
                  ? 'bg-gradient-to-br from-[#fef3c7] via-[#fde68a] to-[#e9b85b] border-[#b45309]/70 text-[#1c1619]'
                  : 'bg-gradient-to-br from-[#f6ead9] via-[#edd7bc] to-[#dfbfa0] border-[#c4a17e] text-[#1c1619]'
              }`}
            >
              {/* Inner Paper Sneak Peek */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-3 h-20 rounded-t-xl bg-[#fffdf6] shadow-inner opacity-90"
              />

              {/* Envelope Lower Side & Bottom Diagonal Fold Creases */}
              <svg
                viewBox="0 0 360 270"
                className="absolute inset-0 w-full h-full rounded-2xl pointer-events-none"
                fill="none"
              >
                <defs>
                  <linearGradient id="flapShadow" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="rgba(0,0,0,0.04)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.18)" />
                  </linearGradient>
                </defs>
                {/* Left & right fold triangles */}
                <polygon
                  points="0,0 180,145 0,270"
                  fill={isCrimson ? 'rgba(0,0,0,0.14)' : 'rgba(120,53,15,0.06)'}
                />
                <polygon
                  points="360,0 180,145 360,270"
                  fill={isCrimson ? 'rgba(0,0,0,0.2)' : 'rgba(120,53,15,0.1)'}
                />
                {/* Bottom fold triangle */}
                <polygon
                  points="0,270 180,122 360,270"
                  fill={
                    isCrimson
                      ? '#881337'
                      : isGold
                      ? '#f5d27a'
                      : '#e7cfb2'
                  }
                  stroke={isCrimson ? 'rgba(251,191,36,0.55)' : 'rgba(146,64,14,0.35)'}
                  strokeWidth="1.4"
                />
                {/* Soft inner drop shadow under top flap */}
                <polygon points="0,0 180,152 360,0" fill="url(#flapShadow)" />
              </svg>

              {/* Animated Top Envelope Flap sliding open */}
              <motion.div
                animate={
                  openingAnim
                    ? { rotateX: 168, y: -14, opacity: 0.2 }
                    : { rotateX: 0, y: 0, opacity: 1 }
                }
                transition={{ duration: 0.48, ease: 'easeInOut' }}
                style={{ transformOrigin: 'top center' }}
                className="absolute inset-x-0 top-0 h-[56%] pointer-events-none z-10"
              >
                <svg viewBox="0 0 360 152" className="w-full h-full" preserveAspectRatio="none">
                  <polygon
                    points="0,0 180,146 360,0"
                    fill={
                      isCrimson
                        ? '#be123c'
                        : isGold
                        ? '#fde68a'
                        : '#f2dfc8'
                    }
                    stroke={isCrimson ? '#fbbf24' : '#b45309'}
                    strokeWidth="1.6"
                  />
                </svg>
              </motion.div>

              {/* Handwritten Address */}
              <div className="absolute bottom-5 inset-x-6 text-center z-10">
                <p
                  className={`font-handwritten text-3xl ${
                    isCrimson ? 'text-amber-100' : 'text-[#1c1619]'
                  }`}
                >
                  To: {theirName}
                </p>
                <p
                  className={`text-[11px] uppercase tracking-[0.2em] mt-0.5 ${
                    isCrimson
                      ? 'text-amber-200/90'
                      : isGold
                      ? 'text-[#78350f]'
                      : 'text-[#6e5239]'
                  }`}
                >
                  Tap the wax seal to open
                </p>
              </div>

              {/* Bursting Hearts & Sparkles when Wax Seal Breaks */}
              {openingAnim &&
                SEAL_BURST.map((b, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0.4, opacity: 1 }}
                    animate={{ x: b.x, y: b.y, scale: 1.25, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none text-base"
                    style={{ color: b.color }}
                  >
                    ♥
                  </motion.span>
                ))}

              {/* Embossed Wax Seal */}
              <motion.div
                whileHover={{ scale: 1.07 }}
                animate={openingAnim ? { scale: 1.28, opacity: 0 } : { scale: 1, opacity: 1 }}
                transition={{ duration: 0.35 }}
                className={`absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-[70px] h-[70px] rounded-full shadow-[0_10px_22px_rgba(0,0,0,0.45)] border-2 flex flex-col items-center justify-center z-20 ${
                  isCrimson
                    ? 'bg-gradient-to-br from-[#fde68a] to-[#d97706] border-[#fffbeb] text-[#7f1d1d]'
                    : isGold
                    ? 'bg-gradient-to-br from-[#9f1239] to-[#65143b] border-[#fbbf24] text-amber-100'
                    : 'bg-gradient-to-br from-[#e11d48] to-[#881337] border-[#fde68a]/80 text-white'
                }`}
              >
                {sealLabel ? (
                  <span className="font-serif-editorial text-xs font-extrabold tracking-tight leading-none">
                    {sealLabel}
                  </span>
                ) : (
                  <Heart className="w-7 h-7 fill-current opacity-95" aria-hidden="true" />
                )}
              </motion.div>
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="letter"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 165, damping: 20 }}
            className="rounded-3xl bg-[#fffdf6] text-[#1c1619] border border-[#e6d5c1] shadow-[0_30px_60px_-16px_rgba(0,0,0,0.45)] p-7 sm:p-10 text-left relative overflow-hidden"
            style={{
              backgroundImage:
                'repeating-linear-gradient(to bottom, transparent, transparent 33px, rgba(190, 18, 60, 0.11) 33px, rgba(190, 18, 60, 0.11) 34px)',
              backgroundPosition: '0 14px',
            }}
          >
            {/* Subtle vertical red notepad margin rule */}
            <div
              aria-hidden="true"
              className="hidden sm:block absolute inset-y-0 left-9 w-px bg-rose-300/45 pointer-events-none"
            />

            <div className="sm:pl-4">
              {/* Notepad Header */}
              <div className="flex items-center justify-between border-b border-[#ead9c6] pb-4 mb-5">
                <span className="font-handwritten text-3xl font-bold text-[#9f1239]">
                  Dearest {theirName},
                </span>
                {!isFinishedTyping && (
                  <button
                    type="button"
                    onClick={() => setDisplayedCount(fullText.length)}
                    className="min-h-[44px] inline-flex items-center px-2 text-xs font-semibold text-[#7a4b58] hover:text-[#be123c] cursor-pointer"
                  >
                    Show full letter
                  </button>
                )}
              </div>

              {/* Handwritten Caveat Typewriter Body with Pastel Highlighter Strokes */}
              <div className="min-h-[150px] font-handwritten text-[24px] sm:text-[26px] leading-[34px] text-[#1c1619] whitespace-pre-wrap">
                {isFinishedTyping ? (
                  <HighlightedLetterText text={fullText} />
                ) : (
                  <>
                    {fullText.slice(0, displayedCount)}
                    <span className="inline-block w-0.5 h-5 bg-[#e11d48] ml-1 animate-pulse align-middle" />
                  </>
                )}
              </div>

              {/* Signature & Bottom-Right Embossed Wax Seal Badge */}
              <div className="mt-8 pt-4 border-t border-[#ead9c6] flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6f5e63] mb-0.5">Always yours,</p>
                  <p className="font-handwritten text-3xl sm:text-4xl font-bold text-[#1c1619]">
                    {yourName}
                  </p>
                  {onRestart && (
                    <button
                      type="button"
                      onClick={onRestart}
                      className="mt-2 min-h-[44px] inline-flex items-center text-xs font-semibold text-[#9f1239] underline underline-offset-4 cursor-pointer"
                    >
                      Replay this gift
                    </button>
                  )}
                </div>

                {/* Bottom-Right Wax Seal Badge */}
                <div
                  aria-hidden="true"
                  className={`w-14 h-14 rounded-full border-2 shadow-md flex items-center justify-center shrink-0 rotate-[-8deg] ${
                    isCrimson
                      ? 'bg-gradient-to-br from-[#be123c] to-[#881337] border-amber-200 text-amber-100'
                      : 'bg-gradient-to-br from-[#d97706] to-[#92400e] border-amber-100 text-white'
                  }`}
                >
                  <Heart className="w-6 h-6 fill-current" />
                </div>
              </div>

              {/* Optional Proposal interactive moment */}
              {occasion === 'proposal' && isFinishedTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 rounded-2xl bg-[#fff5f0] border border-[#fad4c8] p-5 text-center"
                >
                  <p className="font-serif-editorial text-lg font-semibold text-[#1c1619] mb-3">
                    {proposalQuestion || 'Will you be mine forever?'}
                  </p>
                  {!answeredYes ? (
                    <button
                      type="button"
                      onClick={() => setAnsweredYes(true)}
                      className="min-h-[44px] px-6 py-2 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm"
                    >
                      <Heart className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>Yes, a thousand times!</span>
                    </button>
                  ) : (
                    <p className="text-sm font-semibold text-[#be123c] inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#d97706]" aria-hidden="true" />
                      <span>She said YES! Save a screenshot of this moment.</span>
                    </p>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
