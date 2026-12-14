import React, { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Trash2 } from 'lucide-react';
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

export const CAKE_FLAVORS = [
  {
    id: 'midnight-chocolate',
    name: 'Midnight Chocolate',
    subtitle: 'Rich cocoa sponge & gold drip',
    imageUrl:
      'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    baseColor: '#451a03',
    icingColor: '#78350f',
    dripColor: '#fbbf24',
  },
  {
    id: 'strawberry-blush',
    name: 'Strawberry Blush',
    subtitle: 'Soft rose cream & fresh berries',
    imageUrl:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=600&q=80',
    baseColor: '#f5ebe0',
    icingColor: '#fffdf9',
    dripColor: '#7e1d4b',
  },
  {
    id: 'vanilla-gold',
    name: 'Vanilla Gold',
    subtitle: 'Warm buttercream & caramel shimmer',
    imageUrl:
      'https://images.unsplash.com/photo-1535141192574-5d4897c12636?auto=format&fit=crop&w=600&q=80',
    baseColor: '#fef3c7',
    icingColor: '#fffdf9',
    dripColor: '#d97706',
  },
];

const DEFAULT_BALLOONS = [
  'May this year bring unlimited chai & midnight laughs ✨',
  'Never change your warm, chaotic energy!',
  'P.S. You still owe me a birthday treat 😄',
  'Wishing you soft mornings and loud celebrations.',
  'Here is to your best chapter yet!',
];

const STEP_META = [
  {
    title: 'Who is celebrating today?',
    subtitle: 'Add their name, your name, and the age turning today.',
  },
  {
    title: 'Pick their birthday cake flavor',
    subtitle: 'We will bake and light this exact cake during their reveal.',
  },
  {
    title: 'Write 5 balloon pop surprises',
    subtitle: 'Each floating balloon hides a tiny note when they tap to pop it.',
  },
  {
    title: 'Add up to 5 memory photos',
    subtitle: 'Photos are compressed right in your browser so the link stays fast.',
  },
  {
    title: 'Write your birthday letter',
    subtitle: 'Sealed inside a royal wine wax envelope at the end of the surprise.',
  },
  {
    title: 'Lock with a secret PIN & share',
    subtitle: 'Add an optional PIN code, preview everything, and copy your free link.',
  },
];

export default function BirthdayBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('birthday');
  const [stepIndex, setStepIndex] = useState(0);

  const [turningAge, setTurningAge] = useState('21');
  const [cakeFlavor, setCakeFlavor] = useState('strawberry-blush');
  const [frostingMessage, setFrostingMessage] = useState('Make a big wish ✨');
  const [balloonNotes, setBalloonNotes] = useState(DEFAULT_BALLOONS);
  const [photos, setPhotos] = useState([
    { url: GENERATED_IMAGES.birthday, caption: 'Your birthday wish' },
    { url: GENERATED_IMAGES.bestfriend, caption: 'Our favorite coffee run' },
  ]);
  const [message, setMessage] = useState(occasion.defaultMessage);

  const [usePin, setUsePin] = useState(false);
  const [pin, setPin] = useState('2104');
  const [pinHint, setPinHint] = useState(occasion.defaultPinHint);

  const [uploadError, setUploadError] = useState('');
  const [failedCakeImages, setFailedCakeImages] = useState({});
  const [isSaving, setIsSaving] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [savedGift, setSavedGift] = useState(null);
  const [shareUrls, setShareUrls] = useState(null);

  // Auto-save recovery toast state
  const [pendingDraft, setPendingDraft] = useState(null);
  const [showDraftToast, setShowDraftToast] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const existing = loadDraft('birthday');
    if (existing && (existing.message || existing.turningAge || existing.balloonNotes)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('birthday', {
      theirName,
      yourName,
      turningAge,
      cakeFlavor,
      frostingMessage,
      balloonNotes,
      photos,
      message,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    turningAge,
    cakeFlavor,
    frostingMessage,
    balloonNotes,
    photos,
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
      if (pendingDraft.turningAge) setTurningAge(pendingDraft.turningAge);
      if (pendingDraft.cakeFlavor) setCakeFlavor(pendingDraft.cakeFlavor);
      if (pendingDraft.frostingMessage) setFrostingMessage(pendingDraft.frostingMessage);
      if (Array.isArray(pendingDraft.balloonNotes)) setBalloonNotes(pendingDraft.balloonNotes);
      if (Array.isArray(pendingDraft.photos) && pendingDraft.photos.length > 0) {
        setPhotos(pendingDraft.photos);
      }
      if (pendingDraft.message) setMessage(pendingDraft.message);
      if (typeof pendingDraft.usePin === 'boolean') setUsePin(pendingDraft.usePin);
      if (pendingDraft.pin) setPin(pendingDraft.pin);
      if (pendingDraft.pinHint) setPinHint(pendingDraft.pinHint);
      if (typeof pendingDraft.stepIndex === 'number') setStepIndex(pendingDraft.stepIndex);
    }
    setShowDraftToast(false);
  };

  const handleStartFresh = () => {
    clearDraft('birthday');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setTurningAge('21');
    setCakeFlavor('strawberry-blush');
    setFrostingMessage('Make a big wish ✨');
    setBalloonNotes(DEFAULT_BALLOONS);
    setPhotos([
      { url: GENERATED_IMAGES.birthday, caption: 'Your birthday wish' },
      { url: GENERATED_IMAGES.bestfriend, caption: 'Our favorite coffee run' },
    ]);
    setMessage(occasion.defaultMessage);
    setUsePin(false);
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    return {
      id: existingId || generateGiftId(),
      occasion: 'birthday',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      turningAge: turningAge.trim() || '21',
      cakeFlavor,
      frostingMessage: frostingMessage.trim() || `Happy ${turningAge || 'Birthday'}!`,
      balloonNotes: balloonNotes.map((n, i) => n.trim() || DEFAULT_BALLOONS[i]),
      photos,
      message: message.trim() || occasion.defaultMessage,
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['bow', 'tree', 'cake', 'balloons', 'letter'],
    };
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError('');
    try {
      const slotsLeft = Math.max(0, 5 - photos.length);
      const selected = files.slice(0, slotsLeft || 5);
      const compressed = await Promise.all(
        selected.map(async (file) => ({
          url: await uploadImageToCloud(file),
          caption: file.name.replace(/\.[^/.]+$/, '').slice(0, 34) || 'Birthday memory',
        }))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 5));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected image.');
    }
    e.target.value = '';
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('birthday');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    const payload = buildGiftPayload('preview-birthday');
    onOpenGift(payload);
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="birthday"
        occasionTitle="Birthday Surprise"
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
              Turning <strong className="text-[var(--text-main)]">{turningAge || '21'}</strong> ·{' '}
              {CAKE_FLAVORS.find((f) => f.id === cakeFlavor)?.name}
            </p>
            <p>
              {photos.length} {photos.length === 1 ? 'photo' : 'photos'} · 5 balloon notes ·{' '}
              {usePin ? 'PIN protected' : 'Open link'}
            </p>
          </>
        }
      >
        {/* STEP 1: Names & Turning Age */}
        {stepIndex === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                  Recipient Name
                </span>
                <input
                  type="text"
                  maxLength={24}
                  value={theirName}
                  onChange={(e) => setTheirName(e.target.value)}
                  placeholder="Ananya"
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
                  placeholder="Rahul"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm font-medium text-[var(--text-main)]"
                />
              </label>
            </div>

            <label className="block max-w-[200px]">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                Turning Age
              </span>
              <input
                type="text"
                inputMode="numeric"
                maxLength={3}
                value={turningAge}
                onChange={(e) => setTurningAge(e.target.value.replace(/\D/g, ''))}
                placeholder="21"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-lg font-semibold tabular-nums text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 2: Pick Cake Flavor */}
        {stepIndex === 1 && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {CAKE_FLAVORS.map((flavor) => {
                const selected = cakeFlavor === flavor.id;
                const imgFailed = Boolean(failedCakeImages[flavor.id]);
                return (
                  <button
                    key={flavor.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCakeFlavor(flavor.id)}
                    className={`group text-left rounded-2xl p-3 border transition-all cursor-pointer relative overflow-hidden ${
                      selected
                        ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] ring-2 ring-[var(--color-primary)]/25 shadow-sm'
                        : 'bg-[var(--bg-page)] border-[var(--border-main)] hover:border-[var(--color-accent)]/55 hover:shadow-xs'
                    }`}
                  >
                    {/* Photorealistic Bakery Cake Photo */}
                    <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[var(--bg-soft)] mb-3 border border-[var(--border-subtle)]">
                      {!imgFailed ? (
                        <img
                          src={flavor.imageUrl}
                          alt={`${flavor.name} bakery cake`}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedCakeImages((prev) => ({
                              ...prev,
                              [flavor.id]: true,
                            }))
                          }
                          className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <img
                          src={GENERATED_IMAGES.birthday}
                          alt={`${flavor.name} celebration cake`}
                          className="w-full h-full object-cover object-center"
                        />
                      )}

                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[var(--color-primary)] text-[var(--color-primary-contrast)] flex items-center justify-center shadow-md ring-2 ring-white"
                        >
                          <Check className="w-4 h-4 stroke-[2.5]" />
                        </span>
                      )}
                    </div>

                    <div className="px-0.5">
                      <p className="text-sm font-bold text-[var(--text-main)] leading-snug">
                        {flavor.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-snug">
                        {flavor.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                Custom frosting message
              </span>
              <input
                type="text"
                maxLength={40}
                value={frostingMessage}
                onChange={(e) => setFrostingMessage(e.target.value)}
                placeholder={`Happy ${turningAge || '21'}st, ${theirName || 'Ananya'}!`}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 3: 5 Balloon Pop Messages */}
        {stepIndex === 2 && (
          <div className="space-y-3.5">
            {balloonNotes.map((note, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-sub)]">
                    Balloon {idx + 1} note
                  </span>
                  <SparkHelper
                    category="balloon"
                    onPick={(text) => {
                      setBalloonNotes((prev) =>
                        prev.map((item, i) => (i === idx ? text : item))
                      );
                    }}
                  />
                </div>
                <input
                  type="text"
                  maxLength={90}
                  value={note}
                  onChange={(e) => {
                    const val = e.target.value;
                    setBalloonNotes((prev) =>
                      prev.map((item, i) => (i === idx ? val : item))
                    );
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
                />
              </div>
            ))}
          </div>
        )}

        {/* STEP 4: Up to 5 Memory Photos */}
        {stepIndex === 3 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                {photos.length} of 5 photos added
              </p>
              {photos.length < 5 && (
                <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--color-accent)]/30 text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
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

            <div className="space-y-3">
              {photos.map((photo, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2.5 sm:gap-3 p-3 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)]"
                >
                  <div className="w-16 h-16 aspect-square rounded-xl overflow-hidden shrink-0">
                    <img
                      src={photo.url}
                      alt={photo.caption || 'Memory'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                  <input
                    type="text"
                    maxLength={40}
                    value={photo.caption}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhotos((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, caption: val } : p))
                      );
                    }}
                    placeholder="Add a short polaroid caption..."
                    className="flex-1 min-w-0 min-h-[44px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-xs sm:text-sm text-[var(--text-main)]"
                  />
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, i) => i !== idx))
                      }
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

        {/* STEP 5: Birthday Letter */}
        {stepIndex === 4 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Your handwritten note
              </span>
              <SparkHelper
                category="birthdayLetter"
                onPick={(text) => setMessage(text)}
              />
            </div>
            <textarea
              rows={6}
              maxLength={900}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write something warm in your own words..."
              className="w-full p-4 rounded-2xl lined-stationery border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm leading-[32px] text-[var(--text-main)]"
            />
          </div>
        )}

        {/* STEP 6: PIN Lock & Share */}
        {stepIndex === 5 && (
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
