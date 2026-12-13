import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, X } from 'lucide-react';

export const SPARK_IDEAS = {
  balloon: [
    'May this year bring unlimited chai & midnight laughs ✨',
    'Never change your chaotic, warm-hearted energy!',
    'P.S. You still owe me a birthday treat 😄',
    'Hamesha khush rehna—you deserve the softest days!',
    'Dil se wish: every dream on your notes app comes true.',
    'One more year wiser (mostly!).',
  ],
  birthdayLetter: [
    {
      label: 'Warm English',
      text: "Happy Birthday! Watching you grow into the kindest, funniest person I know is my favorite thing. Hope today feels effortless and full of cake, good music, and people who adore you.",
    },
    {
      label: 'Sweet Hinglish',
      text: "Janamdin mubarak! Tumhari smile se poora din bright ho jaata hai. Bas hamesha aise hi hasti rehna, aur haan—aaj ki party meri taraf se pakki! Lots of love.",
    },
    {
      label: 'Playful Bestie',
      text: "Happy Birthday! Another year older, zero percent calmer, and still my favorite human to text at 2 AM. Make a big wish when you blow out the candle!",
    },
  ],
  museumSubtitle: [
    'A quiet corner of the internet built just for us',
    'Every small memory I never want to forget',
    'Humari choti si duniya, ek link mein',
    'Collected moments from day one to today',
  ],
  loveNotes: [
    'The way your eyes light up over good food',
    'How safe and calm everything feels when you hold my hand',
    'Tumhari woh aadat jab tum har baat pe haste ho',
    'Your random voice notes in the middle of busy days',
    'How you remember the smallest things I mention once',
    'Tumhara patience aur mera har drama jhelna ❤️',
  ],
  romanticLetter: [
    {
      label: 'Soft & Honest',
      text: "I built this tiny museum so you can see yourself the way I see you—warm, radiant, and irreplaceable. Thank you for turning ordinary evenings into memories I replay all week.",
    },
    {
      label: 'Hinglish Romance',
      text: "Tumhare saath har chota moment bhi special lagta hai—chahe woh late-night chai ho ya bina wajah lambi baatein. Bas itna kehna tha ki tum meri favourite feeling ho, hamesha.",
    },
    {
      label: 'Still Butterflies',
      text: "Even after all this time, seeing your name pop up on my phone still gives me butterflies. Here is to many more polaroids, inside jokes, and quiet mornings together.",
    },
  ],
  promises: [
    'Always listen first, even when tired',
    'Never go to sleep angry at each other',
    'Unlimited chai & late-night drives',
    'Hamesha tumhari side lena (even in board games)',
    'Celebrate every small win together',
  ],
  puzzleMessage: [
    {
      label: 'Sweet English',
      text: "You put every piece right back where it belongs—just like you do for me every single day. Love you endlessly!",
    },
    {
      label: 'Hinglish Surprise',
      text: "Dekho, picture complete ho gayi! Waise hi jaise tumhare bina meri kahani adhoori lagti hai. Smile karo ab! ✨",
    },
    {
      label: 'Playful Clue',
      text: "Puzzle solved! Now check your messages—there is a real-world surprise waiting for you tonight.",
    },
  ],
  anniversaryLetter: [
    {
      label: 'Classic Anniversary',
      text: "Happy Anniversary! Every year with you feels softer, steadier, and somehow even funnier than the last. Thank you for choosing me on the ordinary days as much as the big ones.",
    },
    {
      label: 'Hinglish Keepsake',
      text: "Happy Anniversary jaan! Waqt kaise nikal gaya pata hi nahi chala, par aaj bhi tumhe dekh kar wahi pehli wali smile aa jaati hai. Here is to forever together.",
    },
  ],
  anniversaryPromises: [
    'Keep dating each other no matter how busy life gets',
    'Always save the last bite for you',
    'Har saal ek nayi jagah saath ghoomna',
    'Hold your hand through every storm and sunshine',
  ],
  apologyLetter: [
    {
      label: 'Sincere English',
      text: "I am truly sorry for how I handled things. You didn't deserve that, and looking back I wish I had paused and listened with a calmer heart. You mean far too much to me to ever let pride get in the way.",
    },
    {
      label: 'Emotional Hinglish',
      text: "Dil se sorry bolna tha. Meri galti thi aur mujhe bilkul achha nahi lag raha ki meri wajah se tum hurt hui. Ek baar maaf kar do—main promise karta hoon aage se aur zyada samajh ke chalunga.",
    },
  ],
  apologyPromise: [
    'I will pause and listen before reacting next time',
    'No excuses—just showing up better for you every day',
    'Aaj se bina soche kuch hurt karne wala nahi bolunga',
    'Bringing your favorite dessert as a small peace offering',
  ],
  bestieHype: [
    {
      label: 'Day-One Bestie',
      text: "To my unpaid therapist, chaos partner, and favorite human on earth: life would be half as funny and twice as hard without you. Thank you for always picking up my calls!",
    },
    {
      label: 'Hinglish Bestie',
      text: "Tere bina toh aadhe plans aur saari gossip adhoori lagti hai! Thank you hamesha mere saath khade rehne ke liye—tu best hai, sach mein.",
    },
  ],
  bestieJokes: [
    'Certified 2 AM Voice Note Listener',
    'Chai & Gossip Co-Founder',
    'Zero Filter Bestie',
    'Lifetime Emergency Contact',
  ],
  proposalReasons: [
    'You feel like home no matter where we are',
    'Even silence with you is my favorite conversation',
    'Tumhare saath har kal aur zyada khoobsurat lagta hai',
    'You make me want to be the kindest version of myself',
  ],
  proposalLetter: [
    {
      label: 'Timeless Proposal',
      text: "From the very first day we met, you quietly became my favorite part of every single morning and the calm at the end of every night. I don't want a single chapter of my future without you in it.",
    },
    {
      label: 'Hinglish Proposal',
      text: "Tumhare aane ke baad sab kuch itna aasaan aur khushnuma lagne laga hai. Ab bas ek hi wish hai—poori zindagi aise hi saath chalna hai. Will you marry me?",
    },
  ],
};

export default function SparkHelper({ category = 'birthdayLetter', onPick, align = 'right' }) {
  const [open, setOpen] = useState(false);
  const items = SPARK_IDEAS[category] || SPARK_IDEAS.birthdayLetter;

  return (
    <div className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="min-h-[44px] px-3.5 py-1.5 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--color-accent)]/35 text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
      >
        <Sparkles className="w-3 h-3 text-[var(--color-accent-text)]" aria-hidden="true" />
        <span>Spark ideas</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className={`absolute z-30 mt-2 w-72 sm:w-80 max-w-[calc(100vw-3rem)] rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-xl p-3 text-left ${
              align === 'left' ? 'left-0' : 'right-0'
            }`}
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-subtle)]">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-primary-text)]">
                Tap to fill (English &amp; Hinglish)
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close suggestions"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full hover:bg-[var(--bg-soft)] text-[var(--text-muted)] cursor-pointer -mr-1.5"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
              {items.map((item, idx) => {
                const isObj = typeof item === 'object';
                const text = isObj ? item.text : item;
                const label = isObj ? item.label : null;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      onPick(text);
                      setOpen(false);
                    }}
                    className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-page)] hover:bg-[var(--bg-soft)] border border-transparent hover:border-[var(--color-accent)]/40 transition-colors cursor-pointer"
                  >
                    {label && (
                      <span className="block text-[10px] font-semibold uppercase tracking-wider text-[var(--color-primary-text)] mb-0.5">
                        {label}
                      </span>
                    )}
                    <span className="block text-xs text-[var(--text-main)] leading-relaxed">
                      {text}
                    </span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
