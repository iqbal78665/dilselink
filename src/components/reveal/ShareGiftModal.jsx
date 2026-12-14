import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Gift,
  Heart,
  MessageCircle,
  Puzzle,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import {
  downloadGiftQrCard,
  getDefaultQrStyleForOccasion,
  getQrSafeUrl,
  QR_CARD_STYLES,
} from '../../utils/qrCard.js';

function stripInlineMediaFromQrGift(gift) {
  if (!gift) return gift;

  const isInlineMediaBase64 = (value) =>
    typeof value === 'string' &&
    /^data:(?:image|audio)\/[^;,]+;base64,/i.test(value);

  return {
    ...gift,
    thenPhoto: isInlineMediaBase64(gift.thenPhoto) ? '' : gift.thenPhoto,
    nowPhoto: isInlineMediaBase64(gift.nowPhoto) ? '' : gift.nowPhoto,
    voiceNoteDataUrl: isInlineMediaBase64(gift.voiceNoteDataUrl)
      ? ''
      : gift.voiceNoteDataUrl,
    photos: Array.isArray(gift.photos)
      ? gift.photos.filter((photo) => !isInlineMediaBase64(photo?.url))
      : gift.photos,
  };
}

function PureScannerQrImage({ value }) {
  const [src, setSrc] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setSrc('');
    setError('');
    if (!value) return undefined;

    QRCode.toDataURL(value, {
      errorCorrectionLevel: 'M',
      margin: 4,
      width: 260,
      color: { dark: '#000000', light: '#ffffff' },
    }).then(
      (dataUrl) => {
        if (active) setSrc(dataUrl);
      },
      () => {
        if (active) setError('Could not generate the QR code. Please share the link instead.');
      }
    );

    return () => {
      active = false;
    };
  }, [value]);

  if (error) return <p role="alert" className="max-w-[260px] p-4 text-xs text-red-700">{error}</p>;
  if (!src) return <div className="w-[260px] h-[260px] bg-white mx-auto" aria-label="Generating QR code" />;
  return <img src={src} width="260" height="260" className="w-[260px] h-[260px] block bg-white mx-auto" alt="Scannable gift QR code" />;
}

function OuterKeepsakeCardFrame({ styleId, theirName, yourName, qrUrl, children }) {
  if (styleId === 'heart-frame') {
    return (
      <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-gradient-to-b from-[#fff1f2] to-[#ffe4e6] border border-[#fecdd3] p-4 text-center shadow-lg">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9f1239]">
          Crimson Heart Keepsake
        </p>
        <p className="font-serif-editorial text-xl font-semibold text-[#881337] mb-3">
          For {theirName} ❤️
        </p>

        {/* Bold Crimson Outer Frame surrounding Pure-White Square QR Box */}
        <div className="mx-auto w-fit rounded-3xl bg-gradient-to-br from-[#ef4444] via-[#dc2626] to-[#991b1b] p-3.5 shadow-md relative">
          <Heart className="w-3.5 h-3.5 text-rose-200/70 fill-rose-200/50 absolute top-1.5 left-2" aria-hidden="true" />
          <Heart className="w-3.5 h-3.5 text-rose-200/70 fill-rose-200/50 absolute top-1.5 right-2" aria-hidden="true" />
          <div className="rounded-xl bg-white p-1">{children}</div>
        </div>

        <p className="font-handwritten text-xl text-[#881337] mt-2.5 leading-tight">
          with love, {yourName}
        </p>
        <a
          href={qrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[11px] font-medium text-[#be123c] underline underline-offset-2 truncate px-2"
          title={qrUrl}
        >
          {qrUrl}
        </a>
      </div>
    );
  }

  if (styleId === 'love-note') {
    return (
      <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-[#fdf6ec] border-2 border-dashed border-[#dc2626] p-4 text-center shadow-lg relative">
        <Heart className="w-3.5 h-3.5 text-[#dc2626] fill-[#fca5a5] absolute top-3 left-3 -rotate-12" aria-hidden="true" />
        <Heart className="w-3.5 h-3.5 text-[#dc2626] fill-[#fecdd3] absolute top-3 right-3 rotate-12" aria-hidden="true" />

        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#b91c1c]">
          Stitched Love Note
        </p>
        <p className="font-serif-editorial text-xl font-semibold text-[#450a0a] mb-3">
          For {theirName}
        </p>

        <div className="mx-auto w-fit rounded-2xl bg-white p-1.5 border border-[#fecaca] shadow-xs">
          {children}
        </div>

        <p className="font-handwritten text-xl text-[#b91c1c] mt-2.5 leading-tight">
          No matter where you are, scan this ✨
        </p>
        <a
          href={qrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[11px] font-medium text-[#7f1d1d] underline underline-offset-2 truncate px-2"
          title={qrUrl}
        >
          {qrUrl}
        </a>
      </div>
    );
  }

  if (styleId === 'peach-secret') {
    return (
      <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-gradient-to-b from-[#fed7aa] via-[#f9c5a2] to-[#fdba74] border border-[#fb923c]/40 p-4 text-center shadow-lg">
        <p className="font-serif-editorial text-2xl font-semibold text-[#431407] leading-tight">
          For you 🤍
        </p>
        <p className="text-xs font-medium text-[#7c2d12] mb-3">
          Dearest {theirName}
        </p>

        <div className="mx-auto w-fit rounded-2xl bg-white p-1.5 shadow-sm">
          {children}
        </div>

        <p className="font-serif-editorial italic text-base font-semibold text-[#431407] mt-3">
          Scan when you&apos;re alone
        </p>
        <a
          href={qrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[11px] font-medium text-[#7c2d12] underline underline-offset-2 truncate px-2"
          title={qrUrl}
        >
          {qrUrl}
        </a>
      </div>
    );
  }

  if (styleId === 'gift-box') {
    return (
      <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-white border-2 border-[#fde68a] p-4 text-center shadow-lg relative">
        <Sparkles className="w-4 h-4 text-[#f59e0b] absolute top-3.5 left-4" aria-hidden="true" />
        <Sparkles className="w-4 h-4 text-[#dc2626] absolute top-3.5 right-4" aria-hidden="true" />

        <div className="w-7 h-7 mx-auto mb-1 rounded-full bg-[#fef3c7] border border-[#f59e0b]/50 flex items-center justify-center">
          <Gift className="w-4 h-4 text-[#b91c1c]" aria-hidden="true" />
        </div>
        <p className="font-serif-editorial text-xl font-semibold text-[#991b1b] mb-3">
          For {theirName} 🎁
        </p>

        <div className="mx-auto w-fit rounded-2xl bg-white p-1 border-2 border-[#dc2626] shadow-xs">
          {children}
        </div>

        <p className="font-handwritten text-xl text-[#b91c1c] mt-2.5 leading-tight">
          wrapped with love by {yourName}
        </p>
        <a
          href={qrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[11px] font-medium text-[#92400e] underline underline-offset-2 truncate px-2"
          title={qrUrl}
        >
          {qrUrl}
        </a>
      </div>
    );
  }

  if (styleId === 'cute-buddy') {
    return (
      <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-gradient-to-b from-[#2563eb] via-[#0284c7] to-[#38bdf8] border-2 border-[#fde047]/70 p-4 text-center shadow-lg">
        <p className="font-serif-editorial text-xl font-semibold text-white mb-1">
          For {theirName} ✨
        </p>

        {/* Cute Smiling Buddy Head Peeking Above Plaque */}
        <div className="mx-auto w-14 h-9 rounded-t-full bg-gradient-to-b from-[#ffedd5] to-[#fdba74] border-2 border-[#fde047] flex flex-col items-center justify-center shadow-xs">
          <div className="flex items-center gap-3 text-[#1e293b] text-[10px] font-bold leading-none">
            <span>^</span>
            <span>^</span>
          </div>
          <div className="w-3 h-1.5 border-b-2 border-[#1e293b] rounded-b-full mt-0.5" />
        </div>

        <div className="mx-auto w-fit rounded-2xl bg-white p-1.5 border-2 border-[#fde047] shadow-md">
          {children}
        </div>

        <p className="font-handwritten text-xl text-[#fef08a] mt-2.5 leading-tight">
          Scan this, bestie! — {yourName}
        </p>
        <a
          href={qrUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-1 block text-[11px] font-medium text-[#e0f2fe] underline underline-offset-2 truncate px-2"
          title={qrUrl}
        >
          {qrUrl}
        </a>
      </div>
    );
  }

  // Ocean Gold (Photo Puzzle)
  return (
    <div className="mx-auto w-full max-w-[310px] rounded-3xl bg-gradient-to-b from-[#bfdbfe] via-[#ddd6fe] to-[#ede9fe] border-2 border-[#1e3a8a]/25 p-4 text-center shadow-lg relative">
      <Puzzle className="w-4 h-4 text-[#1e3a8a] absolute top-3.5 left-4" aria-hidden="true" />
      <Sparkles className="w-4 h-4 text-[#eab308] absolute top-3.5 right-4" aria-hidden="true" />

      <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#3730a3]">
        Photo Puzzle Keepsake
      </p>
      <p className="font-serif-editorial text-xl font-semibold text-[#1e3a8a] mb-3">
        For {theirName}
      </p>

      <div className="mx-auto w-fit rounded-2xl bg-white p-1.5 border-2 border-[#facc15] shadow-md">
        {children}
      </div>

      <p className="font-handwritten text-xl text-[#1e3a8a] mt-2.5 leading-tight">
        Solve the secret puzzle 🧩
      </p>
      <a
        href={qrUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 block text-[11px] font-medium text-[#3730a3] underline underline-offset-2 truncate px-2"
        title={qrUrl}
      >
        {qrUrl}
      </a>
    </div>
  );
}

export default function ShareGiftModal({
  isOpen,
  onClose,
  gift,
  shareUrls,
  onPreviewGift,
}) {
  const [copied, setCopied] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState(() =>
    getDefaultQrStyleForOccasion(gift?.occasion)
  );
  const [downloadingQr, setDownloadingQr] = useState(false);

  useEffect(() => {
    if (gift?.occasion) {
      setSelectedStyle(getDefaultQrStyleForOccasion(gift.occasion));
    }
  }, [gift?.id, gift?.occasion]);

  const qrTargetUrl = useMemo(
    () => getQrSafeUrl(stripInlineMediaFromQrGift(gift), shareUrls),
    [gift, shareUrls]
  );

  if (!isOpen || !gift || !shareUrls) return null;

  const activeUrl = shareUrls.universalUrl || shareUrls.shortLocalUrl;
  const theirName = gift.theirName || 'Someone Special';
  const yourName = gift.yourName || 'Someone Who Loves You';

  const whatsappText = encodeURIComponent(
    `Hey ${theirName}! I made a little interactive surprise for you on DilSeLink ✨ Open it here: ${activeUrl}`
  );
  const whatsappHref = `https://wa.me/?text=${whatsappText}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.createElement('input');
      input.value = activeUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownloadQrCard = async () => {
    if (!qrTargetUrl || downloadingQr) return;
    setDownloadingQr(true);
    try {
      await downloadGiftQrCard({
        gift,
        qrTargetUrl,
        styleId: selectedStyle,
      });
    } finally {
      setDownloadingQr(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-3xl bg-[var(--bg-page)] border border-[var(--border-main)] shadow-2xl p-4 sm:p-6 relative"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close share modal"
          className="sticky float-right top-0 z-10 min-h-[44px] min-w-[44px] rounded-full hover:bg-[var(--bg-soft)] flex items-center justify-center text-[var(--text-sub)] cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>

        <div className="text-center space-y-1.5 mb-4 clear-both">
          <div className="w-10 h-10 mx-auto rounded-2xl bg-[var(--bg-soft)] text-[var(--color-primary-text)] border border-[var(--color-accent)]/35 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[var(--color-accent-text)]" aria-hidden="true" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--color-primary-text)]">
            100% Free Magic Link Ready
          </p>
          <h3
            id="share-modal-title"
            className="font-serif-editorial text-2xl font-semibold text-[var(--text-main)]"
          >
            Gift for {theirName} is wrapped!
          </h3>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">
            Scan directly with Google Lens or download the keepsake card.{' '}
            {gift.pin ? `Locked with PIN ${gift.pin}.` : 'Ready to unwrap.'}
          </p>
        </div>

        {/* Genuine 220x220 Pure Black-on-White QR Inside Selected Outer Aesthetic Card Frame */}
        {qrTargetUrl && (
          <div className="mb-4 space-y-3">
            <OuterKeepsakeCardFrame
              styleId={selectedStyle}
              theirName={theirName}
              yourName={yourName}
              qrUrl={qrTargetUrl}
            >
              <PureScannerQrImage value={qrTargetUrl} />
            </OuterKeepsakeCardFrame>

            {/* Compact 6-Style QR Card Picker Pills */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)] text-center">
                QR Card Style
              </p>
              <div
                role="radiogroup"
                aria-label="Choose QR card style"
                className="flex flex-wrap items-center justify-center gap-1.5"
              >
                {QR_CARD_STYLES.map((style) => {
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setSelectedStyle(style.id)}
                      className={`min-h-[44px] px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 border transition-all cursor-pointer ${
                        active
                          ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)] border-[var(--color-primary)] shadow-xs'
                          : 'bg-[var(--bg-surface)] text-[var(--text-main)] border-[var(--border-main)] hover:border-[var(--color-accent)]/60 hover:bg-[var(--bg-soft)]'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 border border-white/60"
                        style={{ backgroundColor: style.accent }}
                        aria-hidden="true"
                      />
                      <span>{style.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
        {!qrTargetUrl && (
          <p className="mb-4 rounded-xl border border-[var(--border-main)] bg-[var(--bg-soft)] px-3 py-2 text-center text-xs text-[var(--text-muted)]">
            A QR code could not be generated for this gift. Share the full link instead.
          </p>
        )}
        {qrTargetUrl && (
          <p className="mb-4 text-center text-[11px] text-[var(--text-muted)]">
            The QR includes gift text, PIN, and cloud-hosted photos for cross-device viewing. The full link also includes voice notes.
          </p>
        )}

        <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-main)] p-3 mb-4 space-y-1.5">
          <p className="text-[11px] font-medium text-[var(--text-muted)]">
            Full shareable link (includes custom photos &amp; voice note)
          </p>
          <input
            type="text"
            readOnly
            value={activeUrl}
            onClick={(e) => e.currentTarget.select()}
            className="w-full min-h-[44px] text-xs text-[var(--text-main)] bg-[var(--bg-page)] rounded-lg px-2.5 py-2 border border-[var(--border-main)] focus:outline-none"
            aria-label="Shareable gift link"
          />
          {shareUrls.wasTrimmed && (
            <p className="text-[11px] text-[var(--color-accent-text)] bg-[var(--bg-soft)] border border-[var(--color-accent)]/35 rounded-xl px-2.5 py-1.5">
              Share links include all custom text and compressed media; very large links may be shortened by some messaging apps.
            </p>
          )}
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Link copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy free link</span>
              </>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#15803d] hover:bg-[#166534] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Share on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleDownloadQrCard}
            disabled={downloadingQr}
            className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--color-accent)]/40 text-[var(--color-primary-text)] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            {downloadingQr ? (
              <QrCode className="w-4 h-4 animate-pulse" aria-hidden="true" />
            ) : (
              <Download className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{downloadingQr ? 'Generating QR Card…' : 'Download Gift QR Card'}</span>
          </button>

          <button
            type="button"
            onClick={onPreviewGift}
            className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--bg-soft)] border border-[var(--border-main)] text-[var(--text-main)] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
            <span>Open &amp; preview gift now</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
