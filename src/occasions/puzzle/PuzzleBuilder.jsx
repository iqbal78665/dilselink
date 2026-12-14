import React, { useEffect, useRef, useState } from 'react';
import { Grid2X2, ImagePlus } from 'lucide-react';
import BuilderShell from '../../components/builder/BuilderShell.jsx';
import SparkHelper from '../../components/builder/SparkHelper.jsx';
import PinSetupStep from '../../components/builder/PinSetupStep.jsx';
import ShareGiftModal from '../../components/reveal/ShareGiftModal.jsx';
import { GENERATED_IMAGES, getOccasionById } from '../../data/occasions.js';
import {
  buildShareUrls,
  clearDraft,
  generateGiftId,
  loadDraft,
  saveDraft,
  saveGiftLocally,
} from '../../utils/giftLinkEngine.js';
import { uploadImageToCloud } from '../../utils/imageUpload.js';

const STEP_META = [
  {
    title: 'Upload a photo & choose difficulty',
    subtitle: 'Pick a favorite photo to scramble into a playable sliding tile puzzle.',
  },
  {
    title: 'Write the secret unlock message',
    subtitle: 'Revealed with confetti the moment they put the final tile in place.',
  },
  {
    title: 'Optional PIN lock & share link',
    subtitle: 'Protect with a secret PIN or share your free puzzle link right away.',
  },
];

export default function PuzzleBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('puzzle');
  const [stepIndex, setStepIndex] = useState(0);

  const [photoUrl, setPhotoUrl] = useState(GENERATED_IMAGES.puzzle);
  const [photoCaption, setPhotoCaption] = useState('Our favorite afternoon');
  const [gridSize, setGridSize] = useState(3);
  const [message, setMessage] = useState(occasion.defaultMessage);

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
    const existing = loadDraft('puzzle');
    if (existing && (existing.message || existing.gridSize || existing.photoUrl)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('puzzle', {
      theirName,
      yourName,
      photoUrl,
      photoCaption,
      gridSize,
      message,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    photoUrl,
    photoCaption,
    gridSize,
    message,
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
      if (pendingDraft.photoUrl) setPhotoUrl(pendingDraft.photoUrl);
      if (pendingDraft.photoCaption) setPhotoCaption(pendingDraft.photoCaption);
      if (pendingDraft.gridSize) setGridSize(pendingDraft.gridSize);
      if (pendingDraft.message) setMessage(pendingDraft.message);
      if (typeof pendingDraft.usePin === 'boolean') setUsePin(pendingDraft.usePin);
      if (pendingDraft.pin) setPin(pendingDraft.pin);
      if (pendingDraft.pinHint) setPinHint(pendingDraft.pinHint);
      if (typeof pendingDraft.stepIndex === 'number') setStepIndex(pendingDraft.stepIndex);
    }
    setShowDraftToast(false);
  };

  const handleStartFresh = () => {
    clearDraft('puzzle');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setPhotoUrl(GENERATED_IMAGES.puzzle);
    setPhotoCaption('Our favorite afternoon');
    setGridSize(3);
    setMessage(occasion.defaultMessage);
    setUsePin(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const imageUrl = await uploadImageToCloud(file);
      setPhotoUrl(imageUrl);
      setPhotoCaption(file.name.replace(/\.[^/.]+$/, '').slice(0, 34) || 'Special moment');
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected photo.');
    }
    e.target.value = '';
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    return {
      id: existingId || generateGiftId(),
      occasion: 'puzzle',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      gridSize,
      photos: [{ url: photoUrl, caption: photoCaption }],
      message: message.trim() || occasion.defaultMessage,
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['puzzle', 'letter'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('puzzle');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-puzzle'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="puzzle"
        occasionTitle="Photo Puzzle"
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
              Grid: <strong className="text-[var(--text-main)]">{gridSize}×{gridSize}</strong> ·{' '}
              {gridSize === 3 ? 'Easy' : 'Challenge'}
            </p>
            <p>{usePin ? 'Secret PIN protected' : 'Instant play link'}</p>
          </>
        }
      >
        {/* STEP 1: Photo, Names & Grid Difficulty */}
        {stepIndex === 0 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                  Their Name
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

            <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)]">
              <div className="w-24 h-24 aspect-square rounded-xl overflow-hidden shrink-0 border border-[var(--border-input)]">
                <img
                  src={photoUrl}
                  alt="Selected puzzle photo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <div className="flex-1 w-full space-y-2.5">
                <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--border-main)] text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                  <span>Upload puzzle photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="sr-only"
                  />
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Photo caption..."
                  className="w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-xs text-[var(--text-main)]"
                />
                {uploadError && <p className="text-xs text-[var(--color-primary-text)]">{uploadError}</p>}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-[var(--text-sub)] mb-2">
                Choose grid difficulty
              </p>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGridSize(3)}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    gridSize === 3
                      ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                      : 'bg-[var(--bg-page)] border-[var(--border-main)]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
                    <Grid2X2 className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                    <span>3×3 Easy</span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">8 sliding tiles · quick fun</p>
                </button>

                <button
                  type="button"
                  onClick={() => setGridSize(4)}
                  className={`min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    gridSize === 4
                      ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/20'
                      : 'bg-[var(--bg-page)] border-[var(--border-main)]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-main)]">
                    <Grid2X2 className="w-4 h-4 text-[var(--color-accent)]" aria-hidden="true" />
                    <span>4×4 Challenge</span>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">15 tiles · brain teaser</p>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Secret Unlock Message */}
        {stepIndex === 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Unlocked after solving the puzzle
              </span>
              <SparkHelper
                category="puzzleMessage"
                onPick={(text) => setMessage(text)}
              />
            </div>
            <textarea
              rows={5}
              maxLength={700}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write the secret note waiting on the other side..."
              className="w-full p-4 rounded-2xl lined-stationery border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm leading-[32px] text-[var(--text-main)]"
            />
          </div>
        )}

        {/* STEP 3: PIN Lock & Share */}
        {stepIndex === 2 && (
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
