import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Heart } from 'lucide-react';
import { GENERATED_IMAGES } from '../../data/occasions.js';

export default function MemoryGalleryStage({
  photos = [],
  theirName = 'Ananya',
  onComplete,
}) {
  const safePhotos =
    photos.length > 0
      ? photos
      : [{ url: GENERATED_IMAGES.girlfriend, caption: 'One of my favorite days' }];

  const [index, setIndex] = useState(0);
  const current = safePhotos[index] || safePhotos[0];

  const handleNext = () => {
    if (index < safePhotos.length - 1) {
      setIndex((i) => i + 1);
    } else {
      onComplete?.();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto rounded-3xl bg-[#fffdf9]/95 text-[#1c1619] border border-[#f3d0df] p-6 sm:p-8 shadow-2xl text-center">
      <p className="text-[11px] uppercase tracking-[0.2em] text-[#be123c] font-semibold mb-1.5">
        Museum of Us
      </p>
      <h2 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[#1c1619] mb-5">
        Moments kept for {theirName}
      </h2>

      {/* Polaroid Frame */}
      <div className="relative mx-auto max-w-[290px]">
        <div
          className="washi-tape w-24 h-6 mx-auto -mb-3 relative z-10 rotate-[-2deg]"
          aria-hidden="true"
        />
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, rotate: -2, scale: 0.96 }}
            animate={{ opacity: 1, rotate: index % 2 === 0 ? -1 : 1, scale: 1 }}
            exit={{ opacity: 0, rotate: 2, scale: 0.96 }}
            transition={{ duration: 0.25 }}
            className="bg-white p-3.5 pb-6 rounded-xl border border-[#e6d6c6] shadow-[0_16px_30px_-10px_rgba(15,23,42,0.28)]"
          >
            <div className="relative aspect-square rounded-md overflow-hidden bg-[#f5ebe0]">
              <img
                src={current.url}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-center blur-md scale-110 opacity-30"
              />
              <img
                src={current.url}
                alt={current.caption || 'Shared memory'}
                referrerPolicy="no-referrer"
                className="relative z-10 w-full h-full object-contain object-center"
              />
            </div>
            <p className="font-handwritten text-2xl text-[#1c1619] mt-3 leading-snug">
              {current.caption || 'A favorite moment'}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          disabled={index === 0}
          className="min-h-[44px] min-w-[44px] rounded-full border border-[#e6d8cc] flex items-center justify-center text-[#5c4650] disabled:opacity-35 cursor-pointer"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-5 h-5" aria-hidden="true" />
        </button>

        <span className="text-xs font-medium text-[#6f5e63] tabular-nums">
          {index + 1} of {safePhotos.length}
        </span>

        {index < safePhotos.length - 1 ? (
          <button
            type="button"
            onClick={handleNext}
            className="min-h-[44px] px-4 py-2 rounded-full bg-[#fff5f0] hover:bg-[#fce7f3] border border-[#f3d0df] text-[#be123c] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <span>Next photo</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onComplete}
            className="min-h-[44px] px-5 py-2 rounded-full bg-gradient-to-r from-[#e11d48] to-[#be123c] hover:from-[#be123c] hover:to-[#9f1239] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
          >
            <Heart className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
