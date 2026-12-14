import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus } from 'lucide-react';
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

const SITUATIONS = [
  'I said something hurtful',
  'We had a misunderstanding',
  'I broke a promise',
  "I wasn't there when you needed me",
];

const STEP_META = [
  {
    title: 'Who are you apologizing to?',
    subtitle: 'Pick what happened honestly—or write it in your own words.',
  },
  {
    title: 'Write an honest apology letter',
    subtitle: 'Need help starting? Tap Spark ideas for sincere English & Hinglish notes.',
  },
  {
    title: 'Add an optional favorite photo',
    subtitle: 'A quiet reminder of the good moments you share together.',
  },
  {
    title: 'Make one concrete promise to do better',
    subtitle: 'Actions matter most—put one clear promise right beside your note.',
  },
  {
    title: 'Optional PIN lock & share link',
    subtitle: 'Protect with a secret PIN or send your apology link right away.',
  },
];

export default function ApologyBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('apology');
  const [stepIndex, setStepIndex] = useState(0);

  const [apologyReason, setApologyReason] = useState(SITUATIONS[0]);
  const [message, setMessage] = useState(occasion.defaultMessage);
  const [photoUrl, setPhotoUrl] = useState(GENERATED_IMAGES.anniversary);
  const [photoCaption, setPhotoCaption] = useState('You mean so much to me');
  const [promiseLine, setPromiseLine] = useState(
    'I will pause and listen before reacting next time'
  );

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
    const existing = loadDraft('apology');
    if (existing && (existing.apologyReason || existing.message || existing.promiseLine)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('apology', {
      theirName,
      yourName,
      apologyReason,
      message,
      photoUrl,
      photoCaption,
      promiseLine,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    apologyReason,
    message,
    photoUrl,
    photoCaption,
    promiseLine,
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
      if (pendingDraft.apologyReason) setApologyReason(pendingDraft.apologyReason);
      if (pendingDraft.message) setMessage(pendingDraft.message);
      if (pendingDraft.photoUrl) setPhotoUrl(pendingDraft.photoUrl);
      if (pendingDraft.photoCaption) setPhotoCaption(pendingDraft.photoCaption);
      if (pendingDraft.promiseLine) setPromiseLine(pendingDraft.promiseLine);
      if (typeof pendingDraft.usePin === 'boolean') setUsePin(pendingDraft.usePin);
      if (pendingDraft.pin) setPin(pendingDraft.pin);
      if (pendingDraft.pinHint) setPinHint(pendingDraft.pinHint);
      if (typeof pendingDraft.stepIndex === 'number') setStepIndex(pendingDraft.stepIndex);
    }
    setShowDraftToast(false);
  };

  const handleStartFresh = () => {
    clearDraft('apology');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setApologyReason(SITUATIONS[0]);
    setMessage(occasion.defaultMessage);
    setPhotoUrl(GENERATED_IMAGES.anniversary);
    setPromiseLine('I will pause and listen before reacting next time');
    setUsePin(false);
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const url = await uploadImageToCloud(file);
      setPhotoUrl(url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected image.');
    }
    e.target.value = '';
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    return {
      id: existingId || generateGiftId(),
      occasion: 'apology',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      apologyReason: apologyReason.trim() || SITUATIONS[0],
      message: message.trim() || occasion.defaultMessage,
      photos: [{ url: photoUrl, caption: photoCaption }],
      promiseLine: promiseLine.trim() || 'I will listen with patience and care',
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['apology-letter', 'forgive-meter'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('apology');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-apology'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="apology"
        occasionTitle="Peace Offering"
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
            <p className="truncate">{apologyReason}</p>
            <p>{usePin ? 'Secret PIN protected' : 'Open link'}</p>
          </>
        }
      >
        {/* STEP 1: Names & What Happened */}
        {stepIndex === 0 && (
          <div className="space-y-4">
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

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[var(--text-sub)]">What happened?</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {SITUATIONS.map((item) => {
                  const active = apologyReason === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setApologyReason(item)}
                      className={`min-h-[46px] px-4 py-2.5 rounded-2xl border text-left text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] text-[var(--color-primary-text)]'
                          : 'bg-[var(--bg-page)] border-[var(--border-main)] text-[var(--text-sub)] hover:border-[var(--color-accent)]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>

              <label className="block pt-2">
                <span className="block text-xs font-medium text-[var(--text-muted)] mb-1">
                  Or customize reason:
                </span>
                <input
                  type="text"
                  maxLength={80}
                  value={apologyReason}
                  onChange={(e) => setApologyReason(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
                />
              </label>
            </div>
          </div>
        )}

        {/* STEP 2: Apology Letter */}
        {stepIndex === 1 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Honest letter
              </span>
              <SparkHelper
                category="apologyLetter"
                onPick={(text) => setMessage(text)}
              />
            </div>
            <textarea
              rows={6}
              maxLength={900}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full p-4 rounded-2xl lined-stationery border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm leading-[32px] text-[var(--text-main)]"
            />
          </div>
        )}

        {/* STEP 3: Optional Photo */}
        {stepIndex === 2 && (
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)]">
            <div className="w-28 h-28 aspect-square rounded-xl overflow-hidden shrink-0 border border-[var(--border-input)]">
              <img
                src={photoUrl}
                alt="Memory"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <div className="flex-1 w-full space-y-2.5">
              <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--border-main)] text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <ImagePlus className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />
                <span>Upload photo</span>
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
                placeholder="Caption..."
                className="w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-xs text-[var(--text-main)]"
              />
              {uploadError && <p className="text-xs text-[var(--color-primary-text)]">{uploadError}</p>}
            </div>
          </div>
        )}

        {/* STEP 4: Promise Line */}
        {stepIndex === 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                My promise going forward
              </span>
              <SparkHelper
                category="apologyPromise"
                onPick={(text) => setPromiseLine(text)}
              />
            </div>
            <input
              type="text"
              maxLength={120}
              value={promiseLine}
              onChange={(e) => setPromiseLine(e.target.value)}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
            />
          </div>
        )}

        {/* STEP 5: PIN & Share */}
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
