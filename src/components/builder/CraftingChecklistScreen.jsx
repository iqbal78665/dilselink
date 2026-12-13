import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Sparkles } from 'lucide-react';

function getChecklistItems(gift) {
  const occ = gift?.occasion || 'birthday';
  const name = gift?.theirName || 'them';

  switch (occ) {
    case 'girlfriend':
      return [
        `Polishing the Museum of ${name} brass plaque`,
        'Scattering pink & peach rose petals across the foyer',
        'Scrambling your favorite photo into a 3×3 secret puzzle',
        'Pinning your love notes & promises parchment',
        'Sealing the crimson wax envelope with your PIN',
      ];
    case 'anniversary':
      return [
        'Setting the live ticking relationship clock',
        'Swirling rose-gold particles & heart padlock',
        'Framing your Then & Now keepsake comparison',
        'Marking key lines by hand in crimson ink',
        'Preparing the Forever meter & metallic keepsake card',
      ];
    case 'apology':
      return [
        'Folding the royal-blue & crimson peace envelope',
        'Sketching the pleading orange kitty beside your note',
        'Writing your apology on lined stationery',
        'Tucking your promise line into the parchment',
        'Calibrating the forgiveness meter & tulip celebration',
      ];
    case 'bestfriend':
      return [
        'Engraving your bestie superlative trophies',
        'Setting up the chaos vibe-check quiz',
        'Developing Polaroid snapshots with masking tape',
        'Locking your hype letter in royal wax',
        `Wrapping ${name}'s 100% free surprise link`,
      ];
    case 'proposal':
      return [
        'Framing every reason why it has always been you',
        'Growing the blooming heart-balloon tree',
        'Tucking your chosen ring inside the velvet box',
        'Pressing your love letter in wax',
        'Setting up celebratory fireworks for the big question',
      ];
    case 'puzzle':
      return [
        'Cutting your memory into smooth sliding tiles',
        'Scrambling a guaranteed-solvable board',
        'Hiding your secret message on the other side',
        'Mixing confetti bursts for the final tile click',
        `Wrapping ${name}'s interactive puzzle surprise`,
      ];
    case 'birthday':
    default:
      return [
        'Stacking fresh sponge cake tiers & drip frosting',
        'Lighting the sparkler candle for a birthday wish',
        'Inflating 5 floating balloons with your secret notes',
        'Pressing your letter into gold-trimmed parchment',
        'Hiding the miniature wooden door & bouquet kitty',
      ];
  }
}

/**
 * Animated checklist card shown right after clicking "See the preview".
 * Checks off 5 custom action lines sequentially with a progress bar before launching the reveal.
 */
export default function CraftingChecklistScreen({ gift, onDone }) {
  const items = useMemo(() => getChecklistItems(gift), [gift]);
  const [checkedCount, setCheckedCount] = useState(0);

  useEffect(() => {
    setCheckedCount(0);
    const timers = [];
    items.forEach((_, idx) => {
      timers.push(
        setTimeout(() => {
          setCheckedCount(idx + 1);
        }, 320 + idx * 380)
      );
    });
    timers.push(
      setTimeout(() => {
        onDone?.();
      }, 320 + items.length * 380 + 380)
    );
    return () => timers.forEach((t) => clearTimeout(t));
  }, [items, onDone]);

  const progress = Math.round((checkedCount / items.length) * 100);
  const theirName = gift?.theirName || 'Ananya';

  return (
    <div className="min-h-[100dvh] paper-grain flex items-center justify-center p-4 sm:p-6 overflow-x-hidden">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-2xl p-6 sm:p-8 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-[var(--bg-soft)] border border-[var(--color-accent)]/40 text-[var(--color-primary-text)] flex items-center justify-center">
            <Sparkles className="w-5 h-5 animate-pulse" aria-hidden="true" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--color-accent-text)]">
            Handcrafting Surprise
          </p>
          <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-main)]">
            Crafting {theirName}’s surprise…
          </h2>
        </div>

        {/* 5 Animated Checklist Rows */}
        <ul className="space-y-2.5">
          {items.map((text, idx) => {
            const done = idx < checkedCount;
            const active = idx === checkedCount;
            return (
              <motion.li
                key={idx}
                initial={{ opacity: 0.45, x: -4 }}
                animate={{
                  opacity: done || active ? 1 : 0.45,
                  x: 0,
                }}
                transition={{ duration: 0.2 }}
                className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 border text-xs sm:text-sm transition-colors ${
                  done
                    ? 'bg-[var(--bg-soft)] border-[var(--color-primary)]/35 text-[var(--text-main)] font-medium'
                    : 'bg-[var(--bg-page)] border-[var(--border-subtle)] text-[var(--text-sub)]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    done
                      ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                      : active
                      ? 'border-2 border-[var(--color-primary)] text-[var(--color-primary-text)]'
                      : 'border border-[var(--border-input)] bg-[var(--bg-surface)]'
                  }`}
                >
                  {done ? (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 18 }}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                  )}
                </span>
                <span className="leading-snug">{text}</span>
              </motion.li>
            );
          })}
        </ul>

        {/* Progress Bar */}
        <div className="space-y-1.5">
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-soft)] overflow-hidden">
            <motion.div
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-accent)]"
            />
          </div>
          <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] tabular-nums">
            <span>100% Free Keepsake</span>
            <span>{progress}%</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
