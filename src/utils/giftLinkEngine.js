import LZString from 'lz-string';
import { getOccasionById } from '../data/occasions.js';
import { getSavedTheme } from './theme.js';

const COMPACT_OCCASION_MAP = {
  b: 'birthday',
  g: 'girlfriend',
  f: 'bestfriend',
  a: 'anniversary',
  p: 'proposal',
  s: 'apology',
  z: 'puzzle',
};

const LOCAL_STORAGE_KEY = 'dilselink_gifts_v1';
const DRAFT_PREFIX = 'dilselink_draft_v2_';
const DB_NAME = 'dilselink_db';
const STORE_NAME = 'gifts';

function openGiftsDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export function generateGiftId() {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `dl-${suffix}`;
}

export function saveDraft(occasionId, draftData) {
  try {
    localStorage.setItem(
      `${DRAFT_PREFIX}${occasionId}`,
      JSON.stringify({
        updatedAt: Date.now(),
        data: draftData,
      })
    );
  } catch {
    // Ignore storage quota issues for oversized inline draft media
  }
}

export function loadDraft(occasionId) {
  try {
    const raw = localStorage.getItem(`${DRAFT_PREFIX}${occasionId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.data || null;
  } catch {
    return null;
  }
}

export function clearDraft(occasionId) {
  try {
    localStorage.removeItem(`${DRAFT_PREFIX}${occasionId}`);
  } catch {
    // Ignore
  }
}

export async function saveGiftLocally(gift) {
  const id = gift.id || generateGiftId();
  const record = {
    ...gift,
    id,
    createdAt: gift.createdAt || new Date().toISOString(),
  };

  try {
    const existingRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
    const existing = existingRaw ? JSON.parse(existingRaw) : {};
    existing[id] = record;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore localStorage quota overflow; IndexedDB will store larger photo/audio payloads
  }

  try {
    const db = await openGiftsDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(record);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Fallback gracefully if IndexedDB is blocked in private browsing
  }

  return record;
}

export async function loadGiftById(id) {
  if (!id) return null;

  try {
    const db = await openGiftsDb();
    const found = await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (found) return found;
  } catch {
    // Fall back to localStorage
  }

  try {
    const existingRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!existingRaw) return null;
    const parsed = JSON.parse(existingRaw);
    return parsed[id] || null;
  } catch {
    return null;
  }
}

export function encodeGiftToHash(gift) {
  const compact = {
    v: 3,
    id: gift.id,
    o: gift.occasion,
    th: gift.themeId || getSavedTheme(),
    t: gift.theirName,
    y: gift.yourName,
    m: gift.message,
    p: gift.pin || '',
    h: gift.pinHint || '',
    s: gift.stages || [],
    w: gift.wishPrompt || '',
    q: gift.proposalQuestion || '',
    // Phase 2 Birthday fields
    age: gift.turningAge || '',
    cf: gift.cakeFlavor || '',
    fm: gift.frostingMessage || '',
    bn: Array.isArray(gift.balloonNotes) ? gift.balloonNotes : undefined,
    // Phase 2 Girlfriend (Museum of Us) fields
    ms: gift.museumSubtitle || '',
    vb: gift.vibe || '',
    sd: gift.startDate || '',
    pi: typeof gift.puzzlePhotoIndex === 'number' ? gift.puzzlePhotoIndex : undefined,
    ln: Array.isArray(gift.loveNotes) ? gift.loveNotes : undefined,
    pr: Array.isArray(gift.promises) ? gift.promises : undefined,
    // Phase 2 Puzzle fields
    gs: gift.gridSize || undefined,
    // Phase 3 Anniversary fields
    ad: gift.anniversaryDate || '',
    tp: gift.thenPhoto || '',
    np: gift.nowPhoto || '',
    vn: gift.voiceNoteDataUrl || '',
    // Phase 3 Apology fields
    ar: gift.apologyReason || '',
    pl: gift.promiseLine || '',
    // Phase 3 Best Friend fields
    ij: Array.isArray(gift.insideJokes) ? gift.insideJokes : undefined,
    qq: gift.quizQuestion || '',
    qo: Array.isArray(gift.quizOptions) ? gift.quizOptions : undefined,
    qa: typeof gift.quizAnswerIndex === 'number' ? gift.quizAnswerIndex : undefined,
    // Phase 3 Proposal fields
    rs: Array.isArray(gift.reasons) ? gift.reasons : undefined,
    rg: gift.ringStyle || '',
    ph: (gift.photos || []).slice(0, 8).map((item) => ({
      u: item.url,
      c: item.caption || '',
    })),
  };

  let compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  let wasTrimmed = false;

  // Keep URL hash comfortably shareable across WhatsApp & mobile browsers
  while (compressed.length > 22000 && compact.ph.length > 1) {
    compact.ph = compact.ph.slice(0, compact.ph.length - 1);
    if (typeof compact.pi === 'number' && compact.pi >= compact.ph.length) {
      compact.pi = 0;
    }
    wasTrimmed = true;
    compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  }

  if (compressed.length > 22000 && compact.vn) {
    compact.vn = '';
    wasTrimmed = true;
    compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  }

  if (compressed.length > 22000 && (String(compact.tp).startsWith('data:') || String(compact.np).startsWith('data:'))) {
    if (String(compact.tp).startsWith('data:')) compact.tp = '';
    if (String(compact.np).startsWith('data:')) compact.np = '';
    wasTrimmed = true;
    compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  }

  if (compressed.length > 22000 && compact.ph.length > 0 && String(compact.ph[0]?.u).startsWith('data:')) {
    compact.ph = [];
    wasTrimmed = true;
    compressed = LZString.compressToEncodedURIComponent(JSON.stringify(compact));
  }

  encodeGiftToHash.lastTrimmed = wasTrimmed;
  return compressed;
}

export function decodeGiftFromHash(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;

  if (encoded.startsWith('2.')) {
    try {
      const [occasionAndTheme, theirName, yourName, pin, msg] = encoded
        .slice(2)
        .split('~')
        .map((part) => decodeURIComponent(part || ''));
      const [occasionCode, themeCode] = occasionAndTheme || '';
      const occasion = COMPACT_OCCASION_MAP[occasionCode] || 'birthday';
      const themeId = { r: 'royal', b: 'blush', m: 'midnight' }[themeCode] || 'royal';
      const occMeta = getOccasionById(occasion);
      return {
        id: 'qr-gift',
        occasion,
        themeId,
        theirName: theirName || 'Someone Special',
        yourName: yourName || 'Someone Who Loves You',
        message: msg || occMeta.defaultMessage,
        pin: pin || '',
        pinHint: occMeta.defaultPinHint || '',
        stages: occMeta.defaultStages || ['tree', 'letter'],
        photos: occMeta.defaultPhotos || [],
        ringStyle: 'classic-solitaire',
        cakeFlavor: 'strawberry-blush',
        turningAge: '21',
        gridSize: 3,
      };
    } catch {
      return null;
    }
  }

  if (encoded.startsWith('1.')) {
    try {
      const parts = encoded
        .slice(2)
        .split('~')
        .map((part) => decodeURIComponent(part || ''));
      const [occCode, theirName, yourName, pin, msg] = parts;
      const occasion = COMPACT_OCCASION_MAP[occCode] || 'birthday';
      const occMeta = getOccasionById(occasion);
      return {
        id: 'qr-gift',
        occasion,
        theirName: theirName || 'Someone Special',
        yourName: yourName || 'Someone Who Loves You',
        message: msg || occMeta.defaultMessage,
        pin: pin || '',
        pinHint: occMeta.defaultPinHint || '',
        stages: occMeta.defaultStages || ['tree', 'letter'],
        photos: occMeta.defaultPhotos || [],
        ringStyle: 'classic-solitaire',
        cakeFlavor: 'strawberry-blush',
        turningAge: '21',
        gridSize: 3,
      };
    } catch {
      return null;
    }
  }

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    if (!raw.o && !raw.t && !raw.y && !raw.m && !raw.id) return null;

    const occasion = raw.o || 'birthday';
    const occMeta = getOccasionById(occasion);

    return {
      id: raw.id || 'shared-gift',
      occasion,
      themeId: raw.th || 'royal',
      theirName: raw.t || 'Someone Special',
      yourName: raw.y || 'Someone Who Loves You',
      message: raw.m || occMeta.defaultMessage,
      pin: raw.p || '',
      pinHint: raw.h || '',
      stages:
        Array.isArray(raw.s) && raw.s.length > 0
          ? raw.s
          : occMeta.defaultStages || ['tree', 'letter'],
      wishPrompt: raw.w || '',
      proposalQuestion: raw.q || '',
      turningAge: raw.age || '',
      cakeFlavor: raw.cf || 'strawberry-blush',
      frostingMessage: raw.fm || '',
      balloonNotes: Array.isArray(raw.bn) ? raw.bn : undefined,
      museumSubtitle: raw.ms || '',
      vibe: raw.vb || '',
      startDate: raw.sd || '',
      puzzlePhotoIndex: typeof raw.pi === 'number' ? raw.pi : 0,
      loveNotes: Array.isArray(raw.ln) ? raw.ln : undefined,
      promises: Array.isArray(raw.pr) ? raw.pr : undefined,
      gridSize: raw.gs || 3,
      anniversaryDate: raw.ad || '',
      thenPhoto: raw.tp || '',
      nowPhoto: raw.np || '',
      voiceNoteDataUrl: raw.vn || '',
      apologyReason: raw.ar || '',
      promiseLine: raw.pl || '',
      insideJokes: Array.isArray(raw.ij) ? raw.ij : undefined,
      quizQuestion: raw.qq || '',
      quizOptions: Array.isArray(raw.qo) ? raw.qo : undefined,
      quizAnswerIndex: typeof raw.qa === 'number' ? raw.qa : 0,
      reasons: Array.isArray(raw.rs) ? raw.rs : undefined,
      ringStyle: raw.rg || 'classic-solitaire',
      photos: Array.isArray(raw.ph)
        ? raw.ph.map((item) => ({ url: item.u, caption: item.c || '' }))
        : [],
    };
  } catch {
    return null;
  }
}

export function buildShareUrls(gift) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const shareGift = { ...gift, themeId: gift.themeId || getSavedTheme() };
  const encoded = encodeGiftToHash(shareGift);
  const wasTrimmed = Boolean(encodeGiftToHash.lastTrimmed);
  const universalUrl = `${origin}/open#g=${encoded}`;
  const shortLocalUrl = `${origin}/gift/${gift.id}`;
  return {
    universalUrl,
    shortLocalUrl,
    encoded,
    wasTrimmed,
    themeId: shareGift.themeId,
  };
}

export function compressImageFile(file, maxWidth = 480, quality = 0.65) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const widthScale = maxWidth / img.width;
        const heightScale = (maxWidth * 1.4) / img.height;
        const scale = Math.min(1, widthScale, heightScale);
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
