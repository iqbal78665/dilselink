import React, { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Plus, Puzzle, Trash2 } from 'lucide-react';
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

const VIBES = [
  'Soft & quiet',
  'Silly & loud',
  'Still butterflies',
  'Ride or die',
];

const CURATED_PROMISES = [
  'Always listen first, even on hard days',
  'Never go to sleep angry at each other',
  'Unlimited chai & late-night drives',
  'Celebrate every small win together',
  'Keep taking terrible selfies on trips',
];

const DEFAULT_LOVE_NOTES = [
  'The way your eyes light up over good food',
  'How calm everything feels when you hold my hand',
  'Your random voice notes in the middle of busy days',
];

const STEP_META = [
  {
    title: 'Welcome to the Museum of Us',
    subtitle: 'Set her name, your name, and the opening subtitle on the museum plaque.',
  },
  {
    title: 'Your vibe & the day it started',
    subtitle: 'Pick the mood that fits you two best and your special date.',
  },
  {
    title: 'Curate up to 8 favorite photos',
    subtitle: 'Mark one special photo to become a playable puzzle inside the museum.',
  },
  {
    title: 'Pin 3–5 Reasons I Love You',
    subtitle: 'Each note becomes a tap-to-flip card on the Museum Note Wall.',
  },
  {
    title: 'Write your sealed romantic letter',
    subtitle: 'Unlocked right after she completes your couple photo puzzle.',
  },
  {
    title: 'Seal your promises checklist',
    subtitle: 'Choose or write the promises she will stamp with a glowing seal at the finale.',
  },
  {
    title: 'Lock with a secret PIN & share',
    subtitle: 'Add an optional PIN, preview the museum, and copy your free link.',
  },
];

export default function GirlfriendBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('girlfriend');
  const [stepIndex, setStepIndex] = useState(0);

  const [museumSubtitle, setMuseumSubtitle] = useState(
    'A quiet corner of the internet built just for us'
  );
  const [vibe, setVibe] = useState('Still butterflies');
  const [startDate, setStartDate] = useState('2024-02-14');
  const [photos, setPhotos] = useState(occasion.defaultPhotos);
  const [puzzlePhotoIndex, setPuzzlePhotoIndex] = useState(0);
  const [loveNotes, setLoveNotes] = useState(DEFAULT_LOVE_NOTES);
  const [message, setMessage] = useState(occasion.defaultMessage);
  const [promises, setPromises] = useState(CURATED_PROMISES.slice(0, 3));
  const [customPromise, setCustomPromise] = useState('');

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
    const existing = loadDraft('girlfriend');
    if (existing && (existing.museumSubtitle || existing.loveNotes || existing.promises)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('girlfriend', {
      theirName,
      yourName,
      museumSubtitle,
      vibe,
      startDate,
      photos,
      puzzlePhotoIndex,
      loveNotes,
      message,
      promises,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    museumSubtitle,
    vibe,
    startDate,
    photos,
    puzzlePhotoIndex,
    loveNotes,
    message,
    promises,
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
      if (pendingDraft.museumSubtitle) setMuseumSubtitle(pendingDraft.museumSubtitle);
      if (pendingDraft.vibe) setVibe(pendingDraft.vibe);
      if (pendingDraft.startDate) setStartDate(pendingDraft.startDate);
      if (Array.isArray(pendingDraft.photos) && pendingDraft.photos.length > 0) {
        setPhotos(pendingDraft.photos);
      }
      if (typeof pendingDraft.puzzlePhotoIndex === 'number') {
        setPuzzlePhotoIndex(pendingDraft.puzzlePhotoIndex);
      }
      if (Array.isArray(pendingDraft.loveNotes)) setLoveNotes(pendingDraft.loveNotes);
      if (pendingDraft.message) setMessage(pendingDraft.message);
      if (Array.isArray(pendingDraft.promises)) setPromises(pendingDraft.promises);
      if (typeof pendingDraft.usePin === 'boolean') setUsePin(pendingDraft.usePin);
      if (pendingDraft.pin) setPin(pendingDraft.pin);
      if (pendingDraft.pinHint) setPinHint(pendingDraft.pinHint);
      if (typeof pendingDraft.stepIndex === 'number') setStepIndex(pendingDraft.stepIndex);
    }
    setShowDraftToast(false);
  };

  const handleStartFresh = () => {
    clearDraft('girlfriend');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setMuseumSubtitle('A quiet corner of the internet built just for us');
    setVibe('Still butterflies');
    setStartDate('2024-02-14');
    setPhotos(occasion.defaultPhotos);
    setPuzzlePhotoIndex(0);
    setLoveNotes(DEFAULT_LOVE_NOTES);
    setMessage(occasion.defaultMessage);
    setPromises(CURATED_PROMISES.slice(0, 3));
    setUsePin(false);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError('');
    try {
      const slotsLeft = Math.max(0, 8 - photos.length);
      const compressed = await Promise.all(
        files.slice(0, slotsLeft || 8).map(async (file) => ({
          url: await uploadImageToCloud(file),
          caption: file.name.replace(/\.[^/.]+$/, '').slice(0, 34) || 'Us together',
        }))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 8));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected photos.');
    }
    e.target.value = '';
  };

  const togglePromise = (text) => {
    setPromises((prev) =>
      prev.includes(text) ? prev.filter((p) => p !== text) : [...prev, text]
    );
  };

  const addCustomPromise = () => {
    const clean = customPromise.trim();
    if (!clean) return;
    if (!promises.includes(clean)) {
      setPromises((prev) => [...prev, clean]);
    }
    setCustomPromise('');
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    const safePuzzleIdx =
      puzzlePhotoIndex >= 0 && puzzlePhotoIndex < photos.length ? puzzlePhotoIndex : 0;

    return {
      id: existingId || generateGiftId(),
      occasion: 'girlfriend',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      museumSubtitle: museumSubtitle.trim() || 'A quiet corner of the internet built just for us',
      vibe,
      startDate,
      photos: photos.length > 0 ? photos : [{ url: GENERATED_IMAGES.girlfriend, caption: 'Us' }],
      puzzlePhotoIndex: safePuzzleIdx,
      loveNotes: loveNotes.map((n) => n.trim()).filter(Boolean),
      message: message.trim() || occasion.defaultMessage,
      promises: promises.length > 0 ? promises : CURATED_PROMISES.slice(0, 3),
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['bow', 'tree', 'door', 'gallery', 'puzzle', 'letter', 'promises'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('girlfriend');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-museum'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="girlfriend"
        occasionTitle="Museum of Us"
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
              Vibe: <strong className="text-[var(--text-main)]">{vibe}</strong> · Since {startDate || 'Day 1'}
            </p>
            <p>
              {photos.length} photos · {loveNotes.filter(Boolean).length} love notes ·{' '}
              {promises.length} promises
            </p>
          </>
        }
      >
        {/* STEP 1: Couple Names & Opening Line */}
        {stepIndex === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                  Her Name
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

            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-sub)]">
                  Museum subtitle
                </span>
                <SparkHelper
                  category="museumSubtitle"
                  onPick={(text) => setMuseumSubtitle(text)}
                />
              </div>
              <input
                type="text"
                maxLength={80}
                value={museumSubtitle}
                onChange={(e) => setMuseumSubtitle(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </div>
          </div>
        )}

        {/* STEP 2: Vibe & Start Date */}
        {stepIndex === 1 && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-[var(--text-sub)] mb-2.5">
                Relationship vibe
              </p>
              <div className="grid grid-cols-2 gap-3">
                {VIBES.map((item) => {
                  const selected = vibe === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setVibe(item)}
                      className={`min-h-[48px] px-4 py-2.5 rounded-2xl text-sm font-semibold border transition-all cursor-pointer ${
                        selected
                          ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] text-[var(--color-primary-text)]'
                          : 'bg-[var(--bg-page)] border-[var(--border-main)] text-[var(--text-sub)] hover:border-[var(--color-accent)]/50'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="block max-w-xs">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                Date you met / started dating
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 3: Curated Photos (up to 8 + secret puzzle photo) */}
        {stepIndex === 2 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                {photos.length} of 8 photos · Tap <strong className="text-[var(--color-primary-text)]">Puzzle</strong> on 1 favorite photo
              </p>
              {photos.length < 8 && (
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

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {photos.map((photo, idx) => {
                const isPuzzle = idx === puzzlePhotoIndex;
                return (
                  <div
                    key={idx}
                    className={`flex flex-wrap sm:flex-nowrap items-center gap-2.5 p-2.5 rounded-2xl border ${
                      isPuzzle
                        ? 'bg-[var(--bg-soft)] border-[var(--color-primary)]/50'
                        : 'bg-[var(--bg-page)] border-[var(--border-main)]'
                    }`}
                  >
                    <div className="w-14 h-14 aspect-square rounded-xl overflow-hidden shrink-0">
                      <img
                        src={photo.url}
                        alt={photo.caption || 'Memory'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={38}
                      value={photo.caption}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPhotos((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, caption: val } : p))
                        );
                      }}
                      placeholder="Photo caption..."
                      className="flex-1 min-w-[140px] min-h-[44px] px-3 py-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-xs text-[var(--text-main)]"
                    />
                    <div className="flex items-center gap-1.5 ml-auto shrink-0">
                      <button
                        type="button"
                        onClick={() => setPuzzlePhotoIndex(idx)}
                        className={`min-h-[44px] px-3 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer ${
                          isPuzzle
                            ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                            : 'bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-sub)] hover:border-[var(--color-primary)]/50'
                        }`}
                      >
                        <Puzzle className="w-3 h-3" aria-hidden="true" />
                        <span>{isPuzzle ? 'Puzzle ★' : 'Set puzzle'}</span>
                      </button>
                      {photos.length > 1 && (
                        <button
                          type="button"
                          onClick={() => {
                            setPhotos((prev) => prev.filter((_, i) => i !== idx));
                            if (idx === puzzlePhotoIndex) {
                              setPuzzlePhotoIndex(0);
                            } else if (idx < puzzlePhotoIndex) {
                              setPuzzlePhotoIndex((p) => Math.max(0, p - 1));
                            }
                          }}
                          aria-label="Remove photo"
                          className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--color-primary-text)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 4: Reasons I Love You Note Wall */}
        {stepIndex === 3 && (
          <div className="space-y-3.5">
            {loveNotes.map((note, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[var(--text-sub)]">
                    Reason #{idx + 1}
                  </span>
                  <div className="flex items-center gap-2">
                    <SparkHelper
                      category="loveNotes"
                      onPick={(text) =>
                        setLoveNotes((prev) =>
                          prev.map((item, i) => (i === idx ? text : item))
                        )
                      }
                    />
                    {loveNotes.length > 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLoveNotes((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="min-h-[44px] px-2 text-xs text-[var(--text-muted)] hover:text-[var(--color-primary-text)] cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
                <input
                  type="text"
                  maxLength={95}
                  value={note}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLoveNotes((prev) =>
                      prev.map((item, i) => (i === idx ? val : item))
                    );
                  }}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
                />
              </div>
            ))}

            {loveNotes.length < 5 && (
              <button
                type="button"
                onClick={() => setLoveNotes((prev) => [...prev, ''])}
                className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-page)] hover:bg-[var(--bg-soft)] border border-[var(--border-main)] text-xs font-semibold text-[var(--color-primary-text)] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add another reason ({loveNotes.length}/5)</span>
              </button>
            )}
          </div>
        )}

        {/* STEP 5: Romantic Sealed Letter */}
        {stepIndex === 4 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Your letter for {theirName || 'her'}
              </span>
              <SparkHelper
                category="romanticLetter"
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

        {/* STEP 6: Our Promises Checklist */}
        {stepIndex === 5 && (
          <div className="space-y-4">
            <div className="space-y-2">
              {Array.from(new Set([...CURATED_PROMISES, ...promises])).map((item) => {
                const checked = promises.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => togglePromise(item)}
                    className={`w-full min-h-[46px] px-4 py-2.5 rounded-2xl border text-left text-sm flex items-center gap-3 transition-colors cursor-pointer ${
                      checked
                        ? 'bg-[var(--bg-soft)] border-[var(--color-primary)]/50 text-[var(--text-main)] font-medium'
                        : 'bg-[var(--bg-page)] border-[var(--border-main)] text-[var(--text-sub)]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                        checked
                          ? 'bg-[var(--color-primary)] border-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-input)]'
                      }`}
                    >
                      {checked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                    </span>
                    <span>{item}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                maxLength={70}
                value={customPromise}
                onChange={(e) => setCustomPromise(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomPromise();
                  }
                }}
                placeholder="Write a custom promise..."
                className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={addCustomPromise}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-xs font-semibold cursor-pointer shrink-0"
              >
                Add
              </button>
            </div>
          </div>
        )}

        {/* STEP 7: PIN Lock & Share */}
        {stepIndex === 6 && (
          <PinSetupStep
            theirName={theirName || 'her'}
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
