import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Delete, HelpCircle, Lock, Unlock } from 'lucide-react';
import RevealAtmosphere from './RevealAtmosphere.jsx';
import {
  playCelebrationChime,
  playPinError,
  playPinTap,
  startAmbientMelody,
  unlockAudio,
} from '../../utils/soundEffects.js';

export default function PinGate({
  pin = '1402',
  pinHint = '',
  theirName = 'Ananya',
  onUnlock,
}) {
  const targetPin = String(pin || '1402').replace(/\D/g, '') || '1402';
  const pinLength = targetPin.length === 6 ? 6 : 4;
  const expected = targetPin.slice(0, pinLength).padEnd(pinLength, '0');

  const [entered, setEntered] = useState('');
  const [shakeCount, setShakeCount] = useState(0);
  const [errorText, setErrorText] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const handleDigit = (digit) => {
    if (unlocked || entered.length >= pinLength) return;
    unlockAudio();
    playPinTap();
    setErrorText('');
    const next = entered + digit;
    setEntered(next);

    if (next.length === pinLength) {
      if (next === expected) {
        setUnlocked(true);
        startAmbientMelody();
        playCelebrationChime();
        const t = setTimeout(() => {
          onUnlock();
        }, 550);
        timersRef.current.push(t);
      } else {
        playPinError();
        setShakeCount((c) => c + 1);
        setErrorText('Not quite — try again or check the hint.');
        const t = setTimeout(() => {
          setEntered('');
        }, 420);
        timersRef.current.push(t);
      }
    }
  };

  const handleBackspace = () => {
    if (unlocked) return;
    setErrorText('');
    setEntered((prev) => prev.slice(0, -1));
  };

  const handlersRef = useRef({ handleDigit, handleBackspace });
  handlersRef.current = { handleDigit, handleBackspace };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (/^[0-9]$/.test(e.key)) {
        handlersRef.current.handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handlersRef.current.handleBackspace();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <RevealAtmosphere variant="blush-peach" withFloatingHearts>
      <div className="w-full max-w-sm mx-auto rounded-3xl bg-[#fffdf9]/95 text-[#1c1619] border border-[#efc2d5] shadow-[0_28px_56px_-18px_rgba(126,29,75,0.28)] overflow-hidden backdrop-blur-md">
        {/* Locked Sealed Envelope Flap Top */}
        <div className="relative bg-gradient-to-b from-[#fce7f3]/75 to-[#fffdf9] pt-8 pb-4 px-6 border-b border-[#f3d0df]">
          <div className="vintage-postcard-border h-2 w-full absolute top-0 left-0 opacity-90" />
          <svg
            viewBox="0 0 320 64"
            className="w-full h-12 mx-auto pointer-events-none opacity-80"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 4 L160 54 L308 4"
              stroke="rgba(190, 18, 60, 0.35)"
              strokeWidth="1.8"
              strokeDasharray="5 5"
            />
          </svg>

          <div className="text-center -mt-9 relative z-10 space-y-1.5">
            <div className="w-13 h-13 mx-auto rounded-full bg-gradient-to-br from-[#e11d48] to-[#9f1239] border-2 border-amber-200 flex items-center justify-center text-white shadow-lg">
              {unlocked ? (
                <Unlock className="w-5 h-5 text-amber-100" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5 text-amber-100" aria-hidden="true" />
              )}
            </div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold pt-1">
              Sealed Keepsake for {theirName}
            </p>
            <h2 className="font-serif-editorial text-2xl font-semibold text-[#1c1619]">
              {unlocked ? 'Seal broken ✨' : `Enter ${pinLength}-digit PIN`}
            </h2>
          </div>
        </div>

        <div className="p-6 sm:p-7 pt-5">
          {pinHint && (
            <div className="mb-5 px-3.5 py-2.5 rounded-2xl bg-[#fff5f0] border border-[#fad4c8] text-xs text-[#6e5239] flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-[#e11d48] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong className="font-semibold text-[#9f1239]">Hint:</strong> {pinHint}
              </span>
            </div>
          )}

          <motion.div
            key={shakeCount}
            animate={
              shakeCount > 0
                ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.36 }}
            className="flex items-center justify-center gap-3.5 mb-4"
          >
            {Array.from({ length: pinLength }).map((_, i) => {
              const filled = i < entered.length;
              return (
                <div
                  key={i}
                  className={`w-4 h-4 rounded-full border transition-all duration-150 ${
                    unlocked
                      ? 'bg-emerald-500 border-emerald-400 scale-110'
                      : filled
                      ? 'bg-[#e11d48] border-[#be123c] scale-110'
                      : 'bg-white border-[#d6b8c4]'
                  }`}
                />
              );
            })}
          </motion.div>

          <div className="min-h-[20px] text-center mb-4">
            {errorText && (
              <p className="text-xs text-[#be123c] font-semibold">{errorText}</p>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
            {keys.map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="h-14 rounded-2xl bg-[#fff5f0] hover:bg-[#fce7f3] active:scale-95 border border-[#f3d0df] text-lg font-semibold tabular-nums text-[#1c1619] transition-all cursor-pointer shadow-2xs"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setEntered('');
                setErrorText('');
              }}
              className="h-14 rounded-2xl bg-transparent hover:bg-[#fff5f0] text-xs font-semibold text-[#6f5e63] transition-colors cursor-pointer"
            >
              Clear
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-14 rounded-2xl bg-[#fff5f0] hover:bg-[#fce7f3] active:scale-95 border border-[#f3d0df] text-lg font-semibold tabular-nums text-[#1c1619] transition-all cursor-pointer shadow-2xs"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Backspace"
              className="h-14 rounded-2xl bg-transparent hover:bg-[#fff5f0] flex items-center justify-center text-[#6f5e63] transition-colors cursor-pointer"
            >
              <Delete className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </RevealAtmosphere>
  );
}
