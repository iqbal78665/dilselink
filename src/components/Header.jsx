import React from 'react';
import {
  Cake,
  CalendarHeart,
  Coffee,
  Feather,
  Grid2X2,
  Heart,
} from 'lucide-react';
import { OCCASIONS } from '../data/occasions.js';

const OCCASION_ICONS = {
  birthday: Cake,
  girlfriend: Heart,
  bestfriend: Coffee,
  anniversary: CalendarHeart,
  proposal: Heart,
  apology: Feather,
  puzzle: Grid2X2,
};

export default function Header({
  onSelectOccasion,
  onGoHome,
  activeOccasionId,
  showOccasionBar = true,
}) {
  if (!showOccasionBar) return null;

  return (
    <header className="sticky top-0 z-40 bg-[var(--bg-header)] backdrop-blur-md border-b border-[var(--border-main)]">
      <nav
        aria-label="Primary occasions"
        className="max-w-6xl mx-auto px-3 sm:px-6 py-2.5 overflow-x-auto no-scrollbar"
      >
        <div className="w-max mx-auto flex items-center gap-2 sm:gap-2.5">
          {/* Brand Logo cleanly left of the Birthday pill */}
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[44px] flex items-center gap-1.5 sm:gap-2 text-left whitespace-nowrap shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] rounded-full px-2 py-1 mr-1 sm:mr-2 cursor-pointer"
          >
            <span className="w-7 h-7 rounded-lg bg-[var(--bg-soft)] border border-[var(--color-accent)]/40 flex items-center justify-center text-[var(--color-primary-text)] transition-transform duration-200 group-hover:scale-105 shrink-0">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="9" width="18" height="12" rx="2" />
                <path d="M12 9v12" stroke="var(--color-accent)" />
                <path d="M3 13h18" stroke="var(--color-accent)" />
                <path
                  d="M12 9c-1.8-2.4-5-2.6-5-.4 0 1.4 2.2 2.4 5 .4Z"
                  fill="currentColor"
                />
                <path
                  d="M12 9c1.8-2.4 5-2.6 5-.4 0 1.4-2.2 2.4-5 .4Z"
                  fill="var(--color-accent)"
                  stroke="var(--color-accent)"
                />
              </svg>
            </span>
            <span className="font-serif-editorial text-lg sm:text-xl font-bold tracking-tight">
              <span className="text-[var(--color-primary-text)]">DilSe</span>
              <span className="text-[var(--color-accent-text)]">Link</span>
            </span>
          </button>

          {/* Horizontal Occasion Pills */}
          {OCCASIONS.map((occasion) => {
            const Icon = OCCASION_ICONS[occasion.id] || Heart;
            const isActive = activeOccasionId === occasion.id;
            return (
              <button
                key={occasion.id}
                type="button"
                onClick={() => onSelectOccasion(occasion.id)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer border ${
                  isActive
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)] shadow-xs'
                    : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-main)] hover:border-[var(--color-accent)]/65 hover:text-[var(--color-primary-text)] hover:bg-[var(--bg-soft)]'
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isActive
                      ? 'text-[var(--color-primary-contrast)]'
                      : 'text-[var(--color-primary-text)]'
                  }`}
                  aria-hidden="true"
                />
                <span>{occasion.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
