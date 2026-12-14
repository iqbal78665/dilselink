import React, { useEffect, useRef, useState } from 'react';
import { Check, ImagePlus, Mic, Plus, Square, Trash2 } from 'lucide-react';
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

const DEFAULT_PROMISES = [
  'Keep dating each other no matter how busy life gets',
  'Always save the last bite for you',
  'Hold your hand through every storm and sunshine',
];

const STEP_META = [
  {
    title: 'Couple names & anniversary date',
    subtitle: 'Your start date powers a real-time ticking counter of every second together.',
  },
  {
    title: '“Then & Now” pair + memory gallery',
    subtitle: 'Add a Then vs Now comparison pair plus up to 4 favorite photos together.',
  },
  {
    title: 'Record a 45-second voice note (optional)',
    subtitle: 'Leave a real message in your voice—or skip straight to your letter.',
  },
  {
    title: 'Write your anniversary letter',
    subtitle: 'Paired with your voice note inside a royal wine wax-sealed envelope.',
  },
  {
    title: 'Promises for the next chapter',
    subtitle: 'These vows appear on your final 3D metallic keepsake card.',
  },
  {
    title: 'PIN lock & free shareable link',
    subtitle: 'Protect with an optional PIN, preview everything, and copy your link.',
  },
];

export default function AnniversaryBuilder({
  theirName,
  setTheirName,
  yourName,
  setYourName,
  onSelectOccasion,
  onGoHome,
  onOpenGift,
}) {
  const occasion = getOccasionById('anniversary');
  const [stepIndex, setStepIndex] = useState(0);

  const [anniversaryDate, setAnniversaryDate] = useState('2023-02-14');
  const [thenPhoto, setThenPhoto] = useState(GENERATED_IMAGES.anniversary);
  const [nowPhoto, setNowPhoto] = useState(GENERATED_IMAGES.girlfriend);
  const [photos, setPhotos] = useState(occasion.defaultPhotos);
  const [voiceNoteDataUrl, setVoiceNoteDataUrl] = useState('');
  const [message, setMessage] = useState(occasion.defaultMessage);
  const [promises, setPromises] = useState(DEFAULT_PROMISES);
  const [customPromise, setCustomPromise] = useState('');

  const [usePin, setUsePin] = useState(false);
  const [pin, setPin] = useState('1402');
  const [pinHint, setPinHint] = useState(occasion.defaultPinHint);

  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [micError, setMicError] = useState('');
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const timerRef = useRef(null);
  const chunksRef = useRef([]);

  const [uploadError, setUploadError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [savedGift, setSavedGift] = useState(null);
  const [shareUrls, setShareUrls] = useState(null);

  const [pendingDraft, setPendingDraft] = useState(null);
  const [showDraftToast, setShowDraftToast] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    const existing = loadDraft('anniversary');
    if (existing && (existing.anniversaryDate || existing.message || existing.promises)) {
      setPendingDraft(existing);
      setShowDraftToast(true);
    }
    hydratedRef.current = true;
  }, []);

  useEffect(() => {
    if (!hydratedRef.current || showDraftToast) return;
    saveDraft('anniversary', {
      theirName,
      yourName,
      anniversaryDate,
      thenPhoto,
      nowPhoto,
      photos,
      voiceNoteDataUrl,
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
    anniversaryDate,
    thenPhoto,
    nowPhoto,
    photos,
    voiceNoteDataUrl,
    message,
    promises,
    usePin,
    pin,
    pinHint,
    stepIndex,
    showDraftToast,
  ]);

  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);
      const recorder = mediaRecorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        if (recorder.state !== 'inactive') {
          try {
            recorder.stop();
          } catch {
            // ignore stop errors on teardown
          }
        }
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleContinueDraft = () => {
    if (pendingDraft) {
      if (pendingDraft.theirName) setTheirName(pendingDraft.theirName);
      if (pendingDraft.yourName) setYourName(pendingDraft.yourName);
      if (pendingDraft.anniversaryDate) setAnniversaryDate(pendingDraft.anniversaryDate);
      if (pendingDraft.thenPhoto) setThenPhoto(pendingDraft.thenPhoto);
      if (pendingDraft.nowPhoto) setNowPhoto(pendingDraft.nowPhoto);
      if (Array.isArray(pendingDraft.photos) && pendingDraft.photos.length > 0) {
        setPhotos(pendingDraft.photos);
      }
      if (pendingDraft.voiceNoteDataUrl) setVoiceNoteDataUrl(pendingDraft.voiceNoteDataUrl);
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
    clearDraft('anniversary');
    setShowDraftToast(false);
    setPendingDraft(null);
    setStepIndex(0);
    setAnniversaryDate('2023-02-14');
    setThenPhoto(GENERATED_IMAGES.anniversary);
    setNowPhoto(GENERATED_IMAGES.girlfriend);
    setPhotos(occasion.defaultPhotos);
    setVoiceNoteDataUrl('');
    setMessage(occasion.defaultMessage);
    setPromises(DEFAULT_PROMISES);
    setUsePin(false);
  };

  const stopRecording = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setMicError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Voice recording is unavailable in this browser. You can skip right ahead to your letter.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];
      let options = {};
      if (MediaRecorder.isTypeSupported?.('audio/webm;codecs=opus')) {
        options = { mimeType: 'audio/webm;codecs=opus', audioBitsPerSecond: 16000 };
      }
      const recorder = new MediaRecorder(stream, options);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (mountedRef.current) {
            setVoiceNoteDataUrl(String(reader.result || ''));
          }
        };
        reader.readAsDataURL(blob);
        stream.getTracks().forEach((t) => t.stop());
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordSeconds((s) => {
          if (s + 1 >= 45) {
            stopRecording();
            return 45;
          }
          return s + 1;
        });
      }, 1000);
    } catch {
      setMicError('Microphone permission was declined. No worries—you can skip this step!');
    }
  };

  const handleComparisonUpload = async (which, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    try {
      const url = await uploadImageToCloud(file);
      if (which === 'then') setThenPhoto(url);
      else setNowPhoto(url);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not upload the selected image.');
    }
    e.target.value = '';
  };

  const handleGalleryUpload = async (e) => {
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
    return {
      id: existingId || generateGiftId(),
      occasion: 'anniversary',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      anniversaryDate,
      thenPhoto,
      nowPhoto,
      photos,
      voiceNoteDataUrl,
      message: message.trim() || occasion.defaultMessage,
      promises: promises.length > 0 ? promises : DEFAULT_PROMISES,
      pin: cleanPin.length === 4 || cleanPin.length === 6 ? cleanPin : '',
      pinHint: usePin ? pinHint.trim() : '',
      stages: ['bow', 'tree', 'counter', 'thennow', 'voiceletter', 'forever'],
    };
  };

  const handleGenerateLink = async () => {
    setIsSaving(true);
    const payload = buildGiftPayload();
    const persisted = await saveGiftLocally(payload);
    const urls = buildShareUrls(persisted);
    clearDraft('anniversary');
    setSavedGift(persisted);
    setShareUrls(urls);
    setIsSaving(false);
    setShareModalOpen(true);
  };

  const handlePreviewSurprise = () => {
    onOpenGift(buildGiftPayload('preview-anniversary'));
  };

  const currentMeta = STEP_META[stepIndex];

  return (
    <>
      <BuilderShell
        occasionId="anniversary"
        occasionTitle="Anniversary Archive"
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
              Together since <strong className="text-[var(--text-main)]">{anniversaryDate}</strong>
            </p>
            <p>
              Then &amp; Now pair · {photos.length} gallery photos ·{' '}
              {voiceNoteDataUrl ? 'Voice note attached' : 'No voice note'}
            </p>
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

            <label className="block max-w-xs">
              <span className="block text-xs font-semibold text-[var(--text-sub)] mb-1.5">
                Anniversary / Start Date
              </span>
              <input
                type="date"
                value={anniversaryDate}
                onChange={(e) => setAnniversaryDate(e.target.value)}
                className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
            </label>
          </div>
        )}

        {/* STEP 2: Then & Now + Gallery */}
        {stepIndex === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)] p-3.5 text-center space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent-text)]">
                  Then Photo
                </p>
                <div className="w-full aspect-square rounded-xl overflow-hidden">
                  <img
                    src={thenPhoto}
                    alt="Then comparison"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-main)] text-xs font-semibold text-[var(--color-primary-text)] inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Then</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleComparisonUpload('then', e)}
                    className="sr-only"
                  />
                </label>
              </div>

              <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)] p-3.5 text-center space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary-text)]">
                  Now Photo
                </p>
                <div className="w-full aspect-square rounded-xl overflow-hidden">
                  <img
                    src={nowPhoto}
                    alt="Now comparison"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
                <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-main)] text-xs font-semibold text-[var(--color-primary-text)] inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Change Now</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleComparisonUpload('now', e)}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {uploadError && <p className="text-xs text-[var(--color-primary-text)]">{uploadError}</p>}

            <div className="space-y-3 pt-2 border-t border-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-sub)]">
                  Extra Gallery Photos ({photos.length}/4)
                </span>
                {photos.length < 4 && (
                  <label className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-soft)] hover:bg-[var(--bg-soft-hover)] border border-[var(--color-accent)]/30 text-[var(--color-primary-text)] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                    <ImagePlus className="w-3.5 h-3.5 text-[var(--color-primary-text)]" aria-hidden="true" />
                    <span>Add photos</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleGalleryUpload}
                      className="sr-only"
                    />
                  </label>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {photos.map((p, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-main)]"
                  >
                    <div className="w-12 h-12 aspect-square rounded-lg overflow-hidden shrink-0">
                      <img
                        src={p.url}
                        alt={p.caption || 'Memory'}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={30}
                      value={p.caption}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPhotos((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, caption: val } : item))
                        );
                      }}
                      className="flex-1 min-w-0 min-h-[44px] text-xs bg-[var(--bg-surface)] px-2.5 py-1.5 rounded-lg border border-[var(--border-input)] text-[var(--text-main)]"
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
          </div>
        )}

        {/* STEP 3: 45-Second Voice Note Recorder */}
        {stepIndex === 2 && (
          <div className="rounded-2xl bg-[var(--bg-page)] border border-[var(--border-main)] p-5 sm:p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[var(--bg-soft)] border border-[var(--color-accent)]/30 text-[var(--color-primary-text)] flex items-center justify-center">
              <Mic className="w-6 h-6" aria-hidden="true" />
            </div>

            <div>
              <p className="text-sm font-semibold text-[var(--text-main)]">
                {isRecording
                  ? `Recording… 0:${String(recordSeconds).padStart(2, '0')} / 0:45`
                  : voiceNoteDataUrl
                  ? 'Voice note recorded & ready ✨'
                  : 'Tap record to speak up to 45 seconds'}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Optional—you can re-record or skip this step anytime.
              </p>
            </div>

            {!isRecording && !voiceNoteDataUrl && (
              <button
                type="button"
                onClick={startRecording}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                <span>Start recording</span>
              </button>
            )}

            {isRecording && (
              <button
                type="button"
                onClick={stopRecording}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#120e16] text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer border border-white/15"
              >
                <Square className="w-4 h-4 fill-current text-[var(--color-accent-bright)]" aria-hidden="true" />
                <span>Stop recording</span>
              </button>
            )}

            {voiceNoteDataUrl && !isRecording && (
              <div className="space-y-3">
                <audio controls src={voiceNoteDataUrl} className="w-full max-w-xs mx-auto" />
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setVoiceNoteDataUrl('');
                      startRecording();
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-main)] text-xs font-semibold text-[var(--text-sub)] cursor-pointer"
                  >
                    Re-record
                  </button>
                  <button
                    type="button"
                    onClick={() => setVoiceNoteDataUrl('')}
                    className="min-h-[44px] px-4 py-2 rounded-full text-xs font-medium text-[var(--color-primary-text)] cursor-pointer"
                  >
                    Remove audio
                  </button>
                </div>
              </div>
            )}

            {micError && <p className="text-xs text-[var(--color-primary-text)]">{micError}</p>}
          </div>
        )}

        {/* STEP 4: Anniversary Letter */}
        {stepIndex === 3 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Your anniversary note
              </span>
              <SparkHelper
                category="anniversaryLetter"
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

        {/* STEP 5: Promises for the Next Chapter */}
        {stepIndex === 4 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[var(--text-sub)]">
                Select or add vows ({promises.length})
              </span>
              <SparkHelper
                category="anniversaryPromises"
                onPick={(text) => {
                  if (!promises.includes(text)) setPromises((p) => [...p, text]);
                }}
              />
            </div>

            <div className="space-y-2">
              {Array.from(new Set([...DEFAULT_PROMISES, ...promises])).map((item) => {
                const checked = promises.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() =>
                      setPromises((prev) =>
                        prev.includes(item)
                          ? prev.filter((x) => x !== item)
                          : [...prev, item]
                      )
                    }
                    className={`w-full min-h-[44px] px-4 py-2 rounded-2xl border text-left text-sm flex items-center gap-3 cursor-pointer ${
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

            <div className="flex gap-2">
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
                placeholder="Write a promise for next year..."
                className="flex-1 min-w-0 min-h-[44px] px-3.5 py-2 rounded-xl bg-[var(--bg-page)] border border-[var(--border-input)] focus:border-[var(--color-primary)] focus:outline-none text-sm text-[var(--text-main)]"
              />
              <button
                type="button"
                onClick={addCustomPromise}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 6 */}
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
