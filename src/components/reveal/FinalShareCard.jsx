import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, MessageCircle, QrCode, Sparkles } from 'lucide-react';
import { buildShareUrls, generateGiftId } from '../../utils/giftLinkEngine.js';
import { downloadGiftQrCard, getQrSafeUrl } from '../../utils/qrCard.js';

/**
 * Final Free Shareable Link Card rendered at the end of EVERY preview/reveal.
 * Zero payments, zero ₹199 pricing — instant Copy Magic Link, WhatsApp Share, & QR Keepsake Card download.
 */
export default function FinalShareCard({ gift, lightSurface = false }) {
  const [copied, setCopied] = useState(false);
  const [downloadingQr, setDownloadingQr] = useState(false);

  const shareData = useMemo(() => {
    if (!gift) return null;
    const isTransient = !gift.id || gift.id.startsWith('preview-') || gift.id.startsWith('demo-');
    const cleanGift = {
      ...gift,
      id: isTransient ? generateGiftId() : gift.id,
    };
    const urls = buildShareUrls(cleanGift);
    const qrTargetUrl = getQrSafeUrl(cleanGift, urls);
    return {
      gift: cleanGift,
      urls,
      qrTargetUrl,
      activeUrl: urls.universalUrl || urls.shortLocalUrl,
    };
  }, [gift]);

  if (!shareData) return null;

  const theirName = shareData.gift.theirName || 'them';
  const whatsappText = encodeURIComponent(
    `Hey ${theirName}! I made a little interactive surprise for you on DilSeLink ✨ Open it here: ${shareData.activeUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareData.activeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement('input');
      input.value = shareData.activeUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownloadQr = async () => {
    if (!shareData.qrTargetUrl || downloadingQr) return;
    setDownloadingQr(true);
    try {
      await downloadGiftQrCard({
        gift: shareData.gift,
        qrTargetUrl: shareData.qrTargetUrl,
      });
    } finally {
      setDownloadingQr(false);
    }
  };

  return (
    <div
      className={`mt-6 rounded-3xl p-5 sm:p-6 text-center border shadow-lg space-y-4 ${
        lightSurface
          ? 'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-main)]'
          : 'bg-[var(--bg-reveal-card)] border-white/15 text-white'
      }`}
    >
      <div className="space-y-1">
        <p className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] font-semibold text-[var(--color-accent-bright)]">
          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
          <span>100% Free Magic Link</span>
        </p>
        <h3 className="font-serif-editorial text-xl sm:text-2xl font-semibold">
          Send it to {theirName} — 100% Free
        </h3>
        <p
          className={`text-xs ${
            lightSurface ? 'text-[var(--text-muted)]' : 'text-[#d6cbd4]'
          }`}
        >
          No payments, no sign-up—copy your magic link, send on WhatsApp, or download the QR card.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[46px] px-4 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy Magic Link</span>
            </>
          )}
        </button>

        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[46px] px-4 py-2.5 rounded-full bg-[#15803d] hover:bg-[#166534] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handleDownloadQr}
          disabled={downloadingQr}
          className={`min-h-[46px] px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 border cursor-pointer disabled:opacity-60 ${
            lightSurface
              ? 'bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border-[var(--border-main)] text-[var(--color-primary-text)]'
              : 'bg-white/10 hover:bg-white/15 border-white/20 text-white'
          }`}
        >
          {downloadingQr ? (
            <QrCode className="w-4 h-4 animate-pulse" aria-hidden="true" />
          ) : (
            <Download className="w-4 h-4" aria-hidden="true" />
          )}
          <span>{downloadingQr ? 'Saving…' : 'QR Keepsake'}</span>
        </button>
      </div>
    </div>
  );
}
