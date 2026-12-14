import React, { useEffect, useRef, useState } from 'react';
import { Award, Check, ImagePlus, Plus, Trash2 } from 'lucide-react';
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

const DEFAULT_JOKES = [
  'Certified 2 AM Voice Note Listener',
  'Chai & Gossip Co-Founder',
  'Lifetime Emergency Contact',
];

const STEP_META = [
  {
    title: 'Core Memories & Chaos',
    subtitle: 'Set your bestie’s name, your name, and your friendship era.',
  },
  {
    title: 'Pick inside-joke superlative awards',
    subtitle: 'We turn these into golden friendship trophies during their reveal.',
  },
  {
    title: 'Add up to 5 chaotic & favorite photos',
    subtitle: 'Upload snapshots with funny captions for the Polaroid memory wall.',
  },
  {
    title: 'Friendship vibe check + hype letter',
    subtitle: 'Add a quick inside-joke quiz question and write your real thank-you note.',
  },
  {
    title: 'Optional PIN lock & share link',
    subtitle: 'Protect with a PIN or send your free bestie capsule on WhatsApp.',
  },
];

export default function BestFriendBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('bestfriend');
  const [stepIndex, setStepIndex] = useState(0);

  const [vibe, setVibe] = useState('Unfiltered & unstoppable');
  const [insideJokes, setInsideJokes] = useState(DEFAULT_JOKES);
  const [customJoke, setCustomJoke] = useState('');
  const [photos, setPhotos] = useState(occasion.defaultPhotos);
  const [quizQuestion, setQuizQuestion] = useState('What is our default emergency cure?');
  const [quizOptions, setQuizOptions] = useState([
    'Iced coffee & gossip',
    'A calm 8-hour nap',
    'Ignoring all problems',
  ]);
  const [quizAnswerIndex, setQuizAnswerIndex] = useState(0);
  const [message, setMessage] = useState(occasion.defaultMessage);

  const [usePin, setUsePin] = useState(false);
  const [pin, setPin] = useState('2020');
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
    const existing = loadDraft('bestfriend');
    if (existing && (existing.insideJokes || existing.message)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('bestfriend', {
      theirName,
      yourName,
      vibe,
      insideJokes,
      photos,
      quizQuestion,
      quizOptions,
      quizAnswerIndex,
      message,
      usePin,
      pin,
      pinHint,
      stepIndex,
    });
  }, [
    theirName,
    yourName,
    vibe,
    insideJokes,
    photos,
    quizQuestion,
    quizOptions,
    quizAnswerIndex,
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
      if (pendingDraft.vibe) setVibe(pendingDraft.vibe);
      if (Array.isArray(pendingDraft.insideJokes)) setInsideJokes(pendingDraft.insideJokes);
      if (Array.isArray(pendingDraft.photos) && pendingDraft.photos.length > 0) {
        setPhotos(pendingDraft.photos);
      }
      if (pendingDraft.quizQuestion) setQuizQuestion(pendingDraft.quizQuestion);
      if (Array.isArray(pendingDraft.quizOptions)) setQuizOptions(pendingDraft.quizOptions);
      if (typeof pendingDraft.quizAnswerIndex === 'number') {
        setQuizAnswerIndex(pendingDraft.quizAnswerIndex);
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
    clearDraft('bestfriend');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setInsideJokes(DEFAULT_JOKES);
    setPhotos(occasion.defaultPhotos);
    setMessage(occasion.defaultMessage);
    setUsePin(false);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploadError('');
    try {
      const slotsLeft = Math.max(0, 5 - photos.length);
      const compressed = await Promise.all(
        files.slice(0, slotsLeft || 5).map(async (file) => ({
          url: await uploadImageToCloud(file),
          caption: file.name.replace(/\.[^/.]+$/, '').slice(0, 32) || 'Core memory',
        }))
      );
      setPhotos((prev) => [...prev, ...compressed].slice(0, 5));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected photo.');
    }
    e.target.value = '';
  };

  const addCustomJoke = () => {
    const clean = customJoke.trim();
    if (!clean) return;
    if (!insideJokes.includes(clean)) {
      setInsideJokes((prev) => [...prev, clean].slice(0, 6));
    }
    setCustomJoke('');
  };

  const buildGiftPayload = (existingId) => {
    const cleanPin = usePin ? pin.replace(/\D/g, '').slice(0, 6) : '';
    return {
      id: existingId || generateGiftId(),
      occasion: 'bestfriend',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      vibe,
      insideJokes: insideJokes.length > 0 ? insideJokes : DEFAULT_JOKES,
      photos,
      quizQuestion: quizQuestion.trim() || 'What is our default emergency cure?',
      quizOptions,
      quizAnswerIndex,
      message: message.trim() || occasion.defaultMessage,
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['bow', 'quiz', 'wall', 'letter'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('bestfriend');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-bestfriend'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="bestfriend"
        occasionTitle="Best Friend Capsule"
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
            <p>{insideJokes.length} superlative badges · {photos.length} photos</p>
            <p>{usePin ? 'Secret PIN protected' : 'Open link'}</p>
          </>
        }
      >
        {/* STEP 1 */}
        {stepIndex === 0 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                  Bestie’s Name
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

            <label className="block">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                Friendship vibe
              </span>
              <input
                type="text"
                maxLength={60}
                value={vibe}
                onChange={(e) => setVibe(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 2: Inside Joke Badges */}
        {stepIndex === 1 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Tap to toggle superlative awards
              </span>
              <SparkHelper
                category="bestieJokes"
                onPick={(text) => {
                  if (!insideJokes.includes(text)) {
                    setInsideJokes((p) => [...p, text].slice(0, 6));
                  }
                }}
              />
            </div>

            <div className="space-y-2">
              {Array.from(new Set([...DEFAULT_JOKES, ...insideJokes])).map((badge) => {
                const active = insideJokes.includes(badge);
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() =>
                      setInsideJokes((prev) =>
                        prev.includes(badge)
                          ? prev.filter((x) => x !== badge)
                          : [...prev, badge].slice(0, 6)
                      )
                    }
                    className={`w-full min-h-[44px] px-4 py-2 rounded-2xl border text-left text-sm flex items-center gap-3 cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-soft)] border-[var(--color-primary)] text-[var(--text-main)] font-medium'
                        : 'bg-[var(--bg-page)] border-[var(--border-main)] text-[var(--text-sub)]'
                    }`}
                  >
                    <Award className="w-4 h-4 text-[var(--color-accent)] shrink-0" aria-hidden="true" />
                    <span className="flex-1">{badge}</span>
                    {active && <Check className="w-4 h-4 text-[var(--color-primary-text)]" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={50}
                value={customJoke}
                onChange={(e) => setCustomJoke(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addCustomJoke();
                  }
                }}
                placeholder="Add an inside joke award..."
                className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={addCustomJoke}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 3: Up to 5 Photos */}
        {stepIndex === 2 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {photos.length} of 5 photos
              </span>
              {photos.length < 5 && (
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

        {/* STEP 4: Quiz & Hype Letter */}
        {stepIndex === 3 && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)] p-4 space-y-3">
              <p className="text-xs font-semibold text-[var(--color-primary-text)] uppercase tracking-wider">
                Mini Friendship Vibe Check
              </p>
              <input
                type="text"
                maxLength={80}
                value={quizQuestion}
                onChange={(e) => setQuizQuestion(e.target.value)}
                className="w-full min-h-[44px] px-3 py-1.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] text-sm font-medium text-[var(--text-main)]"
              />
              <div className="space-y-2">
                {quizOptions.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQuizAnswerIndex(idx)}
                      className={`min-h-[44px] px-3 py-1 rounded-full text-[11px] font-semibold cursor-pointer shrink-0 ${
                        quizAnswerIndex === idx
                          ? 'bg-[var(--color-primary)] text-[var(--color-primary-contrast)]'
                          : 'bg-[var(--bg-surface)] border border-[var(--border-main)] text-[var(--text-muted)]'
                      }`}
                    >
                      {quizAnswerIndex === idx ? 'Correct ★' : 'Mark'}
                    </button>
                    <input
                      type="text"
                      maxLength={45}
                      value={opt}
                      onChange={(e) => {
                        const val = e.target.value;
                        setQuizOptions((prev) =>
                          prev.map((item, i) => (i === idx ? val : item))
                        );
                      }}
                      className="flex-1 min-w-0 min-h-[44px] px-3 py-1 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-input)] text-xs text-[var(--text-main)]"
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-sub)]">Hype letter</span>
                <SparkHelper
                  category="bestieHype"
                  onPick={(text) => setMessage(text)}
                />
              </div>
              <textarea
                rows={5}
                maxLength={800}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full p-4 rounded-2xl lined-stationery border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm leading-[32px] text-[var(--text-main)]"
              />
            </div>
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
