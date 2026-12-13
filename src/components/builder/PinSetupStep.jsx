import React from 'react';
import { Eye, Lock, Sparkles } from 'lucide-react';

export default function PinSetupStep({
  theirName = 'them',
  usePin,
  setUsePin,
  pin,
  setPin,
  pinHint,
  setPinHint,
  onPreview,
  onGenerateLink,
  isSaving = false,
}) {
  const cleanDigits = pin.replace(/\D/g, '').slice(0, 6);
  const isValidPin = !usePin || cleanDigits.length === 4 || cleanDigits.length === 6;

  return (
    <div className="space-y-6">
      <div className="bg-[var(--bg-page)] rounded-2xl border border-[var(--border-main)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[var(--bg-soft)] text-[var(--color-primary-text)] border border-[var(--color-accent)]/30 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-main)]">
                Protect with a Secret PIN?
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Optional 4-digit or 6-digit keypad before {theirName} unwraps it.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setUsePin(!usePin)}
            className={`min-h-[44px] px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer shrink-0 ${
              usePin
                ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                : 'bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-sub)] hover:border-[var(--color-primary)]/50'
            }`}
          >
            {usePin ? 'PIN On' : 'No PIN'}
          </button>
        </div>

        {usePin && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--border-subtle)]">
            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-sub)] mb-1.5">
                4 or 6-digit PIN
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={cleanDigits}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="1402"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-base font-semibold tracking-[0.25em] tabular-nums text-[var(--text-main)]"
              />
              {!isValidPin && (
                <span className="block text-[11px] text-[var(--color-primary-text)] mt-1">
                  Enter either 4 or 6 digits (e.g. 1402).
                </span>
              )}
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-sub)] mb-1.5">
                Custom hint for {theirName}
              </span>
              <input
                type="text"
                maxLength={64}
                value={pinHint}
                onChange={(e) => setPinHint(e.target.value)}
                placeholder="Our anniversary date (DDMM)"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Final CTAs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onPreview}
          disabled={!isValidPin}
          className="min-h-[50px] px-5 py-3 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-soft)] disabled:opacity-50 border border-[var(--border-main)] text-[var(--text-main)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Eye className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
          <span>See the preview</span>
        </button>

        <button
          type="button"
          onClick={onGenerateLink}
          disabled={isSaving || !isValidPin}
          className="min-h-[50px] px-5 py-3 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] disabled:opacity-50 text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>{isSaving ? 'Wrapping link...' : 'Get Free Shareable Link ✨'}</span>
        </button>
      </div>
    </div>
  );
}
