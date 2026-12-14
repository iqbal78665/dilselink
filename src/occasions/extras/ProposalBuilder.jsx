import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2 } from 'lucide-react';
import BuilderShell from '../../components/builder/BuilderShell.jsx';
import SparkHelper from '../../components/builder/SparkHelper.jsx';
import PinSetupStep from '../../components/builder/PinSetupStep.jsx';
import ShareGiftModal from '../../components/reveal/ShareGiftModal.jsx';
import { getOccasionById } from '../../data/occasions.js';
import {
  buildShareUrls,
  clearDraft,
  generateGiftId,
  loadDraft,
  saveDraft,
  saveGiftLocally,
} from '../../utils/giftLinkEngine.js';
import { uploadImageToCloud } from '../../utils/imageUpload.js';

export const RING_STYLES = [
  {
    id: 'classic-solitaire',
    name: 'Classic Solitaire',
    subtitle: 'Platinum band & brilliant diamond',
    bandColor: '#e2e8f0',
    gemColor: '#f8fafc',
    gemStroke: '#94a3b8',
  },
  {
    id: 'rose-gold-oval',
    name: 'Rose Gold Oval',
    subtitle: 'Warm blush gold & halo oval gem',
    bandColor: '#f5b79f',
    gemColor: '#f5ebe0',
    gemStroke: '#7e1d4b',
  },
  {
    id: 'vintage-emerald',
    name: 'Vintage Emerald',
    subtitle: 'Yellow gold band & emerald cut',
    bandColor: '#fbbf24',
    gemColor: '#a7f3d0',
    gemStroke: '#059669',
  },
];

const DEFAULT_REASONS = [
  'You feel like home no matter where we are',
  'Even silence with you is my favorite conversation',
  'You make me want to be the kindest version of myself',
];

const STEP_META = [
  {
    title: 'Partner names & why it’s always been you',
    subtitle: 'Add 3–5 heartfelt reasons you want to spend forever together.',
  },
  {
    title: 'Pick the ring inside the velvet box',
    subtitle: 'This ring reveals inside an animated velvet box during the big moment.',
  },
  {
    title: 'Add up to 4 couple photos (optional)',
    subtitle: 'Capture a few favorite memories leading up to this question.',
  },
  {
    title: 'Write your proposal letter & question',
    subtitle: 'Sealed in wax right before the velvet ring box opens.',
  },
  {
    title: 'Optional PIN lock & share link',
    subtitle: 'Protect with a secret date PIN, preview everything, and get your link.',
  },
];

export default function ProposalBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('proposal');
  const [stepIndex, setStepIndex] = useState(0);

  const [reasons, setReasons] = useState(DEFAULT_REASONS);
  const [ringStyle, setRingStyle] = useState('classic-solitaire');
  const [photos, setPhotos] = useState(occasion.defaultPhotos);
  const [message, setMessage] = useState(occasion.defaultMessage);
  const [proposalQuestion, setProposalQuestion] = useState('Will you marry me? 💍');

  const [usePin, setUsePin] = useState(false);
  const [pin, setPin] = useState('1402');
  const [pinHint, setPinHint] = useState(occasion.defaultPinHint);

  const [uploadError, setUploadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [savedGift, setSavedGift] = useState(null);
  const [shareUrls, setShareUrls] = useState(null);

  const [pendingDraft, setPendingDraft] = useState(null);
  const [showDraftToast, setShowDraftToast] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const existing = loadDraft('proposal');
    if (existing && (existing.reasons || existing.ringStyle || existing.message)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('proposal', {
      theirName,
      yourName,
      reasons,
      ringStyle,
      photos,
      message,
      proposalQuestion,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    reasons,
    ringStyle,
    photos,
    message,
    proposalQuestion,
    usePin,
    pin,
    pinHint,
    stepIndex,
    showDraftToast,
  ]);

  const handleContinueDraft = () => {
    if (pendingDraft) {
      if (pendingDraft.theirName) setTheirName(pendingDraft.theirName);
      if (pendingDraft.yourName) setYourName(pendingDraft.yourName);
      if (Array.isArray(pendingDraft.reasons)) setReasons(pendingDraft.reasons);
      if (pendingDraft.ringStyle) setRingStyle(pendingDraft.ringStyle);
      if (Array.isArray(pendingDraft.photos) && pendingDraft.photos.length > 0) {
        setPhotos(pendingDraft.photos);
      }
      if (pendingDraft.message) setMessage(pendingDraft.message);
      if (pendingDraft.proposalQuestion) setProposalQuestion(pendingDraft.proposalQuestion);
      if (typeof pendingDraft.usePin === 'boolean') setUsePin(pendingDraft.usePin);
      if (pendingDraft.pin) setPin(pendingDraft.pin);
      if (pendingDraft.pinHint) setPinHint(pendingDraft.pinHint);
      if (typeof pendingDraft.stepIndex === 'number') setStepIndex(pendingDraft.stepIndex);
    }
    setShowDraftToast(false);
  };

  const handleStartFresh = () => {
    clearDraft('proposal');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setReasons(DEFAULT_REASONS);
    setRingStyle('classic-solitaire');
    setPhotos(occasion.defaultPhotos);
    setMessage(occasion.defaultMessage);
    setProposalQuestion('Will you marry me? 💍');
    setUsePin(false);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError('');
    try {
      const slotsLeft = Math.max(0, 4 - photos.length);
      const compressed = await Promise.all(
        files.slice(0, slotsLeft || 4).map(async (file) => ({
          url: await uploadImageToCloud(file),
          caption: file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Us',
        }))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 4));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected photo.');
    }
    e.target.value = '';
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    return {
      id: existingId || generateGiftId(),
      occasion: 'proposal',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      reasons: reasons.map((r) => r.trim()).filter(Boolean),
      ringStyle,
      photos,
      message: message.trim() || occasion.defaultMessage,
      proposalQuestion: proposalQuestion.trim() || 'Will you marry me? 💍',
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['reasons', 'tree', 'letter', 'ringbox'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('proposal');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-proposal'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="proposal"
        occasionTitle="The Big Question"
        stepIndex={stepIndex}
        totalSteps={STEP_META.length}
        steps={STEP_META}
        stepTitle={currentMeta.title}
        stepSubtitle={currentMeta.subtitle}
        theirName={theirName}
        yourName={yourName}
        onSelectOccasion={onSelectOccasion}
        onGoHome={onGoHome}
        onBackStep={() => setStepIndex((s) => Math.max(0, s - 1))}
        onNextStep={() => setStepIndex((s) => Math.min(STEP_META.length - 1, s + 1))}
        onJumpToStep={setStepIndex}
        onPreviewMini={handlePreviewSurprise}
        showDraftToast={showDraftToast}
        onContinueDraft={handleContinueDraft}
        onStartFreshDraft={handleStartFresh}
        hideDefaultFooterNav={stepIndex === STEP_META.length - 1}
        sidebarSummary={
          <>
            <p>
              Ring: <strong className="text-[var(--text-main)]">{RING_STYLES.find((r) => r.id === ringStyle)?.name}</strong>
            </p>
            <p>{reasons.filter(Boolean).length} reasons · {usePin ? 'PIN protected' : 'Open link'}</p>
          </>
        }
      >
        {/* STEP 1 */}
        {stepIndex === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                  Partner’s Name
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={theirName}
                  onChange={(e) => setTheirName(e.target.value)}
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm font-medium text-[var(--text-main)]"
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
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm font-medium text-[var(--text-main)]"
                />
              </label>
            </div>

            <div className="space-y-3 pt-1">
              <p className="text-xs font-semibold text-[var(--text-sub)]">
                Why it has always been {theirName || 'you'}
              </p>
              {reasons.map((reason, idx) => (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      Reason #{idx + 1}
                    </span>
                    <SparkHelper
                      category="proposalReasons"
                      onPick={(text) =>
                        setReasons((prev) =>
                          prev.map((item, i) => (i === idx ? text : item))
                        )
                      }
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={95}
                    value={reason}
                    onChange={(e) => {
                      const val = e.target.value;
                      setReasons((prev) =>
                        prev.map((item, i) => (i === idx ? val : item))
                      );
                    }}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
                  />
                </div>
              ))}
              {reasons.length < 5 && (
                <button
                  type="button"
                  onClick={() => setReasons((p) => [...p, ''])}
                  className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-page)] hover:bg-[var(--bg-soft)] border border-[var(--border-main)] text-xs font-semibold text-[var(--color-primary-text)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Add another reason</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* STEP 2: Ring Style Picker */}
        {stepIndex === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {RING_STYLES.map((ring) => {
              const selected = ringStyle === ring.id;
              return (
                <button
                  key={ring.id}
                  type="button"
                  onClick={() => setRingStyle(ring.id)}
                  className={`text-left rounded-2xl p-4 border transition-all cursor-pointer ${
                    selected
                      ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                      : 'bg-[var(--bg-page)] border-[var(--border-main)] hover:border-[var(--color-accent)]'
                  }`}
                >
                  <svg viewBox="0 0 100 100" className="w-20 h-20 mx-auto mb-2" fill="none">
                    <circle
                      cx="50"
                      cy="62"
                      r="22"
                      stroke={ring.bandColor}
                      strokeWidth="7"
                    />
                    <polygon
                      points="50,16 64,30 58,42 42,42 36,30"
                      fill={ring.gemColor}
                      stroke={ring.gemStroke}
                      strokeWidth="2.2"
                      strokeLinejoin="round"
                    />
                    <line x1="36" y1="30" x2="64" y2="30" stroke={ring.gemStroke} strokeWidth="1.2" opacity="0.6" />
                  </svg>
                  <p className="text-sm font-semibold text-[var(--text-main)]">{ring.name}</p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">{ring.subtitle}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* STEP 3: Optional Photos */}
        {stepIndex === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {photos.length} of 4 photos
              </span>
              {photos.length < 4 && (
                <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--border-main)] text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                  <span>Upload photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
              )}
            </div>
            {uploadError && <p className="text-xs text-[var(--color-primary-text)]">{uploadError}</p>}

            <div className="space-y-2.5">
              {photos.map((p, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 sm:gap-3 p-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)]"
                >
                  <div className="w-14 h-14 aspect-square rounded-xl overflow-hidden shrink-0">
                    <img
                      src={p.url}
                      alt={p.caption || 'Memory'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={38}
                    value={p.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhotos((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, caption: val } : item))
                      );
                    }}
                    className="flex-1 min-w-0 min-h-[44px] px-3 py-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] text-xs text-[var(--text-main)]"
                  />
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setPhotos((prev) => prev.filter((_, i) => i !== idx))}
                      aria-label="Remove photo"
                      className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--color-primary-text)] cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4: Proposal Letter & Big Question */}
        {stepIndex === 3 && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-sub)]">
                  Proposal letter
                </span>
                <SparkHelper
                  category="proposalLetter"
                  onPick={(text) => setMessage(text)}
                />
              </div>
              <textarea
                rows={5}
                maxLength={850}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-4 rounded-2xl lined-stationery border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm leading-[32px] text-[var(--text-main)]"
              />
            </div>

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                The Big Question
              </span>
              <input
                type="text"
                maxLength={80}
                value={proposalQuestion}
                onChange={(e) => setProposalQuestion(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm font-medium text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 5 */}
        {stepIndex === 4 && (
          <PinSetupStep
            theirName={theirName || 'them'}
            usePin={usePin}
            setUsePin={setUsePin}
            pin={pin}
            setPin={setPin}
            pinHint={pinHint}
            setPinHint={setPinHint}
            onPreview={handlePreviewSurprise}
            onGenerateLink={handleGenerateLink}
            isSaving={isSaving}
          />
        )}
      </BuilderShell>

      <ShareGiftModal
        isOpen={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        gift={savedGift}
        shareUrls={shareUrls}
        onPreviewGift={() => {
          setShareModalOpen(false);
          onOpenGift(savedGift, shareUrls?.encoded);
        }}
      />
    </>
  );
}
