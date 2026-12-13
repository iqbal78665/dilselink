import React from 'react';
import { Palette, Sparkles } from 'lucide-react';
import { OCCASIONS } from '../data/occasions.js';
import { THEMES, useTheme } from '../utils/theme.js';

const PILL_LABELS = {
  royal: 'Royal Velvet',
  blush: 'Blush',
  midnight: 'Midnight',
};

export default function Footer({ onSelectOccasion, onStartBuilder, onGoHome }) {
  const { themeId, setTheme } = useTheme();

  const handleMakeGift = () => {
    if (typeof onStartBuilder === 'function') {
      onStartBuilder();
    } else if (typeof onSelectOccasion === 'function') {
      onSelectOccasion('birthday');
    }
  };

  return (
    <footer className="bg-[var(--bg-footer)] text-white border-t border-[var(--bg-footer-border)]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 pb-10 border-b border-white/10">
          {/* Left Column: Tagline + Make a gift CTA + Stacked Theme Switcher */}
          <div className="md:col-span-6 flex flex-col items-start gap-5">
            <p className="text-sm sm:text-base text-[#efe8f0] leading-relaxed max-w-md">
              Free digital gifts you build on your phone and send as one magic link ✨
            </p>

            <button
              type="button"
              onClick={handleMakeGift}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] active:scale-[0.98] text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent-bright)]"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Make a gift ✨</span>
            </button>

            <div className="flex flex-col items-start gap-2 w-full static z-0">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-200/85">
                <Palette className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
                <span>Theme</span>
              </div>
              <div
                role="radiogroup"
                aria-label="Theme switcher"
                className="w-fit max-w-full rounded-2xl sm:rounded-full bg-white/10 border border-white/15 p-1 flex flex-wrap items-center gap-1"
              >
                {THEMES.map((preset) => {
                  const active = themeId === preset.id;
                  const displayLabel = PILL_LABELS[preset.id] || preset.shortLabel;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTheme(preset.id)}
                      className={`min-h-[44px] px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
                        active
                          ? 'bg-white text-[#120e16] shadow-sm'
                          : 'text-[#ece4ee] hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: preset.swatches[1] }}
                        aria-hidden="true"
                      />
                      <span>{displayLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Occasions Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/80 mb-3">
              Occasions
            </h4>
            <div className="grid grid-cols-2 md:grid-cols-1 gap-y-2 gap-x-4 text-sm text-[#e4dbe4]">
              {OCCASIONS.map((occ) => (
                <button
                  key={occ.id}
                  type="button"
                  onClick={() => onSelectOccasion(occ.id)}
                  className="text-left hover:text-[var(--color-accent-bright)] transition-colors cursor-pointer py-0.5"
                >
                  {occ.label}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Support Column */}
          <div className="md:col-span-3 space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/80 mb-3">
              Quick Support
            </h4>
            <p className="text-sm text-[#e4dbe4]">
              Works on WhatsApp, Instagram, Safari &amp; Chrome.
            </p>
            <a
              href="#faq"
              onClick={(e) => {
                if (onGoHome && window.location.pathname !== '/') {
                  e.preventDefault();
                  onGoHome('faq');
                }
              }}
              className="inline-block text-sm text-amber-300 hover:text-amber-200 underline underline-offset-4 py-1"
            >
              Read interactive FAQ
            </a>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <span>© {new Date().getFullYear()} DilSeLink · Handcrafted digital keepsakes</span>
          <span>No sign-up required · Zero payments</span>
        </div>
      </div>
    </footer>
  );
}
