import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Eye, RotateCcw, Sparkles } from 'lucide-react';
import Header from '../Header.jsx';
import HangingGiftTag from '../HangingGiftTag.jsx';

export default function BuilderShell({
  occasionId,
  occasionTitle,
  stepIndex,
  totalSteps,
  steps = [],
  stepTitle,
  stepSubtitle,
  theirName,
  yourName,
  onSelectOccasion,
  onGoHome,
  onBackStep,
  onNextStep,
  onJumpToStep,
  onPreviewMini,
  showDraftToast,
  onContinueDraft,
  onStartFreshDraft,
  sidebarSummary,
  hideDefaultFooterNav = false,
  children,
}) {
  const safeTotal = Math.max(1, totalSteps || steps.length || 1);
  const progressPct = Math.round(((stepIndex + 1) / safeTotal) * 100);
  const formattedStep = String(stepIndex + 1).padStart(2, '0');
  const formattedTotal = String(safeTotal).padStart(2, '0');

  return (
    <div className="min-h-[100dvh] paper-grain flex flex-col overflow-x-hidden">
      <Header
        activeOccasionId={occasionId}
        onSelectOccasion={onSelectOccasion}
        onStartBuilder={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onGoHome={onGoHome}
      />

      {/* Auto-save recovery toast */}
      <AnimatePresence>
        {showDraftToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[390px] z-50 rounded-2xl bg-[var(--bg-reveal)] text-white border border-white/15 shadow-2xl p-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-[var(--color-primary)]/25 text-[var(--color-accent-bright)] flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white">
                  Welcome back! Your surprise is safe ✨
                </p>
                <p className="text-xs text-[#d6cbd4] mt-0.5">
                  We saved your draft from earlier. Pick up where you left off or start fresh.
                </p>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onContinueDraft}
                    className="min-h-[44px] px-4 py-1.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer"
                  >
                    Continue
                  </button>
                  <button
                    type="button"
                    onClick={onStartFreshDraft}
                    className="min-h-[44px] px-3.5 py-1.5 rounded-full bg-white/10 hover:bg-white/15 text-[#efe8ea] text-xs font-medium inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                    <span>Start Fresh</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-sub)] hover:text-[var(--color-primary-text)] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </button>

          <button
            type="button"
            onClick={onPreviewMini}
            className="min-h-[44px] px-4 py-1.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-soft)] border border-[var(--border-main)] text-xs font-semibold text-[var(--text-main)] inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Eye className="w-3.5 h-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>See the preview</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
          {/* Desktop Left Sidebar: Bold 01 / 06 counter + Step List + Live Gift Tag */}
          <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-20 space-y-5">
            <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-main)] p-6 shadow-xs space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)]">
                  {occasionTitle} · 100% Free
                </p>
                <div className="mt-2 flex items-baseline gap-1.5 tabular-nums">
                  <span className="font-serif-editorial text-4xl font-bold text-[var(--text-main)]">
                    {formattedStep}
                  </span>
                  <span className="text-lg font-semibold text-[var(--text-muted)]">
                    / {formattedTotal}
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-soft)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--color-primary)] rounded-full transition-all duration-300"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {steps.length > 0 && (
                <nav aria-label="Builder steps" className="space-y-1.5">
                  {steps.map((step, idx) => {
                    const isCurrent = idx === stepIndex;
                    const isCompleted = idx < stepIndex;
                    const numLabel = String(idx + 1).padStart(2, '0');
                    const clickable = typeof onJumpToStep === 'function';
                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={!clickable}
                        onClick={() => clickable && onJumpToStep(idx)}
                        className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center gap-3 transition-colors ${
                          clickable ? 'cursor-pointer' : 'cursor-default'
                        } ${
                          isCurrent
                            ? 'bg-[var(--bg-soft)] border border-[var(--color-primary)]/35 text-[var(--color-primary-text)] font-semibold'
                            : isCompleted
                            ? 'text-[var(--text-main)] hover:bg-[var(--bg-page)]'
                            : 'text-[var(--text-muted)] hover:bg-[var(--bg-page)]'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            isCurrent
                              ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                              : isCompleted
                              ? 'bg-[var(--bg-soft)] text-[var(--color-primary-text)] border border-[var(--color-primary)]/40'
                              : 'bg-[var(--bg-page)] border border-[var(--border-main)] text-[var(--text-muted)]'
                          }`}
                        >
                          {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : numLabel}
                        </span>
                        <span className="text-xs leading-snug line-clamp-2">{step.title}</span>
                      </button>
                    );
                  })}
                </nav>
              )}

              {sidebarSummary && (
                <div className="pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
                  {sidebarSummary}
                </div>
              )}
            </div>

            <div className="rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-main)] p-5 text-center shadow-xs">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)] mb-2">
                Live Gift Tag
              </p>
              <div className="scale-[0.9] origin-top -mb-6">
                <HangingGiftTag theirName={theirName} yourName={yourName} />
              </div>
            </div>
          </aside>

          {/* Right/Main: Step Wizard */}
          <div className="lg:col-span-8 bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-main)] shadow-xs p-5 sm:p-8">
            {/* Mobile Top Progress Bar */}
            <div className="mb-6 lg:hidden">
              <div className="flex items-center justify-between text-xs font-semibold mb-2">
                <span className="uppercase tracking-[0.16em] text-[var(--color-primary-text)]">
                  {occasionTitle} · 100% Free
                </span>
                <span className="text-[var(--text-muted)] tabular-nums">
                  {formattedStep} / {formattedTotal}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--bg-soft)] overflow-hidden">
                <div
                  className="h-full bg-[var(--color-primary)] rounded-full transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="mb-6">
              <p className="hidden lg:block text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-accent-text)] mb-1 tabular-nums">
                Step {formattedStep} of {formattedTotal}
              </p>
              <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold text-[var(--text-main)]">
                {stepTitle}
              </h1>
              {stepSubtitle && (
                <p className="text-sm text-[var(--text-sub)] mt-1.5 leading-relaxed">
                  {stepSubtitle}
                </p>
              )}
            </div>

            {/* Step Body */}
            <AnimatePresence mode="wait">
              <motion.div
                key={stepIndex}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.18 }}
              >
                {children}
              </motion.div>
            </AnimatePresence>

            {/* Step Navigation Footer */}
            {!hideDefaultFooterNav && (
              <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onBackStep}
                  disabled={stepIndex === 0}
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--border-main)] text-sm font-medium text-[var(--text-sub)] hover:bg-[var(--bg-soft)] disabled:opacity-35 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Back</span>
                </button>

                <button
                  type="button"
                  onClick={onNextStep}
                  className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center gap-2 shadow-sm cursor-pointer"
                >
                  <span>Next step</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}

            {hideDefaultFooterNav && stepIndex > 0 && (
              <div className="mt-5 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={onBackStep}
                  className="min-h-[44px] px-4 py-2 rounded-full border border-[var(--border-main)] text-xs font-medium text-[var(--text-sub)] hover:bg-[var(--bg-soft)] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Back to previous step</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Compact Hanging Tag Card */}
        <div className="mt-7 lg:hidden rounded-3xl bg-[var(--bg-surface)] border border-[var(--border-main)] p-6 text-center shadow-xs">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)] mb-3">
            Live Gift Tag
          </p>
          <HangingGiftTag theirName={theirName} yourName={yourName} />
          {sidebarSummary && (
            <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] text-xs text-[var(--text-muted)] space-y-1">
              {sidebarSummary}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
