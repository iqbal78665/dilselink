import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Lock,
  Send,
  Sparkles,
} from 'lucide-react';
import Header from '../components/Header.jsx';
import Footer from '../components/Footer.jsx';
import HangingGiftTag from '../components/HangingGiftTag.jsx';
import PhonePreviewMockup from '../components/PhonePreviewMockup.jsx';
import InteractiveCandleDemo from '../components/InteractiveCandleDemo.jsx';
import ChatFaq from '../components/ChatFaq.jsx';
import { OCCASIONS } from '../data/occasions.js';

const STEPS = [
  {
    num: '01.',
    title: 'Pick an occasion & add your memories',
    description:
      'Choose Birthday, Museum of Us, Proposal, Apology, or Photo Puzzle—then add your photos and write a note in your own words.',
    icon: Sparkles,
  },
  {
    num: '02.',
    title: 'Lock it with a secret PIN',
    description:
      'Set an optional 4-digit or 6-digit code with a personal hint—your anniversary, their birthday, or an inside joke.',
    icon: Lock,
  },
  {
    num: '03.',
    title: 'Copy your free link & send on WhatsApp',
    description:
      'One tap wraps everything into a single shareable link that opens smoothly on any phone without installing an app.',
    icon: Send,
  },
];

function PolaroidMiniPreview({ occasion }) {
  if (occasion.id === 'apology') {
    return (
      <div className="w-full h-full bg-[var(--bg-soft)] flex flex-col items-center justify-center p-4 relative overflow-hidden">
        <div className="w-24 h-24 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-main)] shadow-xs flex flex-col items-center justify-center rotate-[-3deg] p-3">
          <svg viewBox="0 0 64 64" className="w-11 h-11 text-[var(--color-primary-text)] mb-1.5" fill="none">
            <path
              d="M32 54 L10 30 C4 22, 8 11, 18 11 C25 11, 30 16, 32 21 C34 16, 39 11, 46 11 C56 11, 60 22, 54 30 Z"
              fill="var(--bg-soft)"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            <path d="M18 11 L32 32 L46 11" stroke="var(--color-accent)" strokeWidth="1.4" opacity="0.85" />
          </svg>
          <span className="font-handwritten text-base text-[var(--text-main)] leading-none">
            truly sorry
          </span>
        </div>
      </div>
    );
  }

  if (occasion.id === 'puzzle') {
    return (
      <div className="w-full h-full relative overflow-hidden bg-[var(--bg-soft)] p-2">
        <div className="grid grid-cols-3 grid-rows-3 gap-1 w-full h-full">
          {[0, 1, 2, 3, 4, 5, 6, 7].map((tile) => {
            const row = Math.floor(tile / 3);
            const col = tile % 3;
            return (
              <div
                key={tile}
                className="rounded-[3px]"
                style={{
                  backgroundImage: `url(${occasion.image})`,
                  backgroundSize: '300% 300%',
                  backgroundPosition: `${col * 50}% ${row * 50}%`,
                }}
              />
            );
          })}
          <div className="rounded-[3px] border border-dashed border-[var(--color-accent)]/60 bg-[var(--bg-page)]/80" />
        </div>
      </div>
    );
  }

  return (
    <img
      src={occasion.image}
      alt={occasion.cardTitle}
      referrerPolicy="no-referrer"
      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
    />
  );
}

export default function Home({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onUnwrapDemo,
  onGoHome,
}) {
  return (
    <div className="min-h-[100dvh] paper-grain flex flex-col overflow-x-hidden">
      <Header
        onSelectOccasion={onSelectOccasion}
        onGoHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-14 sm:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Column: Inputs & Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-[var(--color-primary-text)]">
                <Check className="w-4 h-4 shrink-0 text-[var(--color-accent-text)]" aria-hidden="true" />
                <span>100% Free · Sent as one shareable link</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-serif-editorial text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight text-[var(--text-main)] leading-[1.08] text-balance">
                  Who is it for?
                </h1>
                <p className="text-base sm:text-lg text-[var(--text-sub)] leading-relaxed max-w-xl">
                  Their name goes on the tag. Inside: a bow to pull, a cake, your photos and a letter in your words.
                </p>
              </div>

              {/* Live Name Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 max-w-xl">
                <label className="block">
                  <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                    Their Name
                  </span>
                  <input
                    type="text"
                    maxLength={24}
                    value={theirName}
                    onChange={(e) => setTheirName(e.target.value)}
                    placeholder="Ananya"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 text-base font-medium text-[var(--text-main)] shadow-xs"
                  />
                </label>

                <label className="block">
                  <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                    Your Name
                  </span>
                  <input
                    type="text"
                    maxLength={24}
                    value={yourName}
                    onChange={(e) => setYourName(e.target.value)}
                    placeholder="Rahul"
                    className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20 text-base font-medium text-[var(--text-main)] shadow-xs"
                  />
                </label>
              </div>

              {/* Primary CTA */}
              <div className="pt-2 space-y-2.5">
                <button
                  type="button"
                  onClick={() => onSelectOccasion('birthday')}
                  className="min-h-[52px] px-7 py-3.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] active:scale-[0.98] text-[var(--color-primary-contrast)] text-sm sm:text-base font-semibold inline-flex items-center gap-2.5 shadow-lg transition-all cursor-pointer"
                >
                  <span>Make the rest of the gift</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <p className="text-xs sm:text-sm text-[var(--text-muted)]">
                  100% Free · Create &amp; share as one magic link ✨
                </p>
              </div>
            </div>

            {/* Right Column: Interactive Hanging Tag + Live Phone Preview */}
            <div className="lg:col-span-6 flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-6 lg:justify-end">
              <div className="shrink-0">
                <HangingGiftTag theirName={theirName} yourName={yourName} />
              </div>
              <div className="shrink-0">
                <PhonePreviewMockup
                  theirName={theirName}
                  yourName={yourName}
                  onUnwrapPreview={onUnwrapDemo}
                />
              </div>
            </div>
          </div>
        </section>

        {/* PICK THE OCCASION POLAROID GRID */}
        <section id="gifts" className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 border-t border-[var(--border-subtle)]">
          <div className="max-w-2xl mb-10 sm:mb-12">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)] mb-2">
              Pick the Occasion
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-main)] text-balance">
              Seven handcrafted keepsakes, ready in minutes
            </h2>
            <p className="text-sm sm:text-base text-[var(--text-sub)] mt-2.5 leading-relaxed">
              Every template is completely free to customize with your own PIN, favorite photos, interactive mini-games, and letter.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-7">
            {OCCASIONS.map((occasion, idx) => (
              <motion.button
                key={occasion.id}
                type="button"
                onClick={() => onSelectOccasion(occasion.id)}
                whileHover={{ y: -4, rotate: 0 }}
                transition={{ duration: 0.2 }}
                style={{ rotate: occasion.tilt }}
                className={`group text-left bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] p-3.5 pb-5 shadow-[0_14px_28px_-14px_rgba(15,23,42,0.22)] hover:shadow-[0_20px_36px_-14px_var(--color-primary-shadow)] transition-shadow relative cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] ${
                  idx === 6 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                {/* Translucent Masking Tape Corners */}
                <span
                  aria-hidden="true"
                  className="washi-tape absolute -top-2.5 left-5 w-14 h-5 -rotate-6 z-10 rounded-[2px]"
                  style={{ background: occasion.tapeTint }}
                />
                <span
                  aria-hidden="true"
                  className="washi-tape absolute -top-2 right-5 w-12 h-5 rotate-6 z-10 rounded-[2px]"
                  style={{ background: occasion.tapeTint }}
                />

                {/* Polaroid Photo Window */}
                <div className="aspect-square rounded-xl overflow-hidden bg-[var(--bg-soft)] mb-3.5 border border-[var(--border-subtle)]">
                  <PolaroidMiniPreview occasion={occasion} />
                </div>

                {/* Caption & Details */}
                <div className="px-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-handwritten text-2xl text-[var(--text-main)] leading-none">
                      {occasion.polaroidCaption}
                    </span>
                    <span className="text-xs font-semibold text-[var(--color-primary-text)] shrink-0 group-hover:translate-x-0.5 transition-transform">
                      Make →
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-main)] mt-1">
                    {occasion.cardTitle}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-1 leading-relaxed">
                    {occasion.description}
                  </p>
                </div>
              </motion.button>
            ))}

            {/* 8th Studio Card linking straight into Custom Builder */}
            <button
              type="button"
              onClick={() => onSelectOccasion('girlfriend')}
              className="text-left rounded-2xl border border-dashed border-[var(--color-accent)]/55 bg-[var(--bg-soft)]/60 hover:bg-[var(--bg-soft)] p-6 flex flex-col justify-between transition-colors cursor-pointer min-h-[260px]"
            >
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent-text)]">
                  Mix &amp; Match
                </span>
                <h3 className="font-serif-editorial text-2xl font-semibold text-[var(--text-main)]">
                  Build from scratch
                </h3>
                <p className="text-xs sm:text-sm text-[var(--text-sub)] leading-relaxed">
                  Combine the secret PIN lock, Cupid’s arrow, blooming tree, and your photos into one custom link—still 100% free.
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary-text)]">
                <span>Open gift builder</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </span>
            </button>
          </div>
        </section>

        {/* HOW IT WORKS (3 STEPS) */}
        <section
          id="how-it-works"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 border-t border-[var(--border-subtle)]"
        >
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)] mb-2">
              How It Works
            </p>
            <h2 className="font-serif-editorial text-3xl sm:text-4xl font-semibold text-[var(--text-main)] text-balance">
              Three quick steps on your phone
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="bg-[var(--bg-card)] rounded-2xl border border-[var(--border-main)] p-6 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="font-serif-editorial text-2xl font-semibold text-[var(--color-primary-text)] tabular-nums">
                        {step.num}
                      </span>
                      <div className="w-10 h-10 rounded-xl bg-[var(--bg-soft)] border border-[var(--color-accent)]/35 text-[var(--color-primary-text)] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-[var(--text-main)] mb-2">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[var(--text-sub)] leading-relaxed">
                      {step.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SOCIAL PROOF & INTERACTIVE CHAT FAQ */}
        <section
          id="faq"
          className="max-w-6xl mx-auto px-4 sm:px-6 py-14 sm:py-20 border-t border-[var(--border-subtle)]"
        >
          <ChatFaq />
        </section>

        {/* INTERACTIVE "MAKE A WISH FIRST" CANDLE MINI-DEMO */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-20">
          <InteractiveCandleDemo recipientName={theirName.trim() || 'Ananya'} />
        </section>
      </main>

      <Footer
        onSelectOccasion={onSelectOccasion}
        onStartBuilder={() => onSelectOccasion('birthday')}
        onGoHome={onGoHome}
      />
    </div>
  );
}
