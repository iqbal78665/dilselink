import React, { useEffect, useRef, useState } from 'react';
import Home from './pages/Home.jsx';
import Builder from './pages/Builder.jsx';
import GiftReveal from './pages/GiftReveal.jsx';
import HeartThreadTransition from './components/HeartThreadTransition.jsx';
import CraftingChecklistScreen from './components/builder/CraftingChecklistScreen.jsx';
import { getOccasionById } from './data/occasions.js';
import { decodeGiftFromHash, loadGiftById } from './utils/giftLinkEngine.js';
import { ThemeProvider, useTheme } from './utils/theme.js';

function extractGiftPayloadFromHash(hash) {
  if (!hash) return '';
  if (hash.startsWith('#g=')) {
    return hash.slice(3).split('&')[0];
  }
  if (hash.startsWith('#data=')) {
    return hash.slice(6).split('&')[0];
  }
  if (hash.includes('g=')) {
    return (hash.split('g=')[1] || '').split('&')[0];
  }
  if (hash.includes('data=')) {
    return (hash.split('data=')[1] || '').split('&')[0];
  }
  return '';
}

function parseRoute() {
  const pathname = window.location.pathname || '/';
  const hash = window.location.hash || '';
  const giftId = new URLSearchParams(window.location.search).get('id');

  if (hash.startsWith('#data=') || hash.startsWith('#g=')) {
    const encoded = extractGiftPayloadFromHash(hash);
    const decoded = decodeGiftFromHash(encoded);
    if (decoded) {
      return { view: 'reveal', gift: decoded };
    }
    return { view: 'malformed-link' };
  }

  if (pathname.startsWith('/open')) {
    const encoded = extractGiftPayloadFromHash(hash);
    if (encoded) {
      const decoded = decodeGiftFromHash(encoded);
      if (decoded) {
        return { view: 'reveal', gift: decoded };
      }
    }
    return { view: 'malformed-link' };
  }

  if (giftId) {
    return { view: 'reveal-id', giftId };
  }

  if (pathname.startsWith('/gift/')) {
    const id = pathname.replace('/gift/', '').split('/')[0];
    if (id) {
      return { view: 'reveal-id', giftId: id };
    }
    return { view: 'malformed-link' };
  }

  if (pathname.startsWith('/preview')) {
    return { view: 'malformed-link', isPreviewRefresh: true };
  }

  if (pathname.startsWith('/build/')) {
    const occasionId = pathname.replace('/build/', '').split('/')[0] || 'birthday';
    return { view: 'builder', occasionId };
  }

  return { view: 'home' };
}

function AppContent() {
  const { setTheme } = useTheme();
  const [theirName, setTheirName] = useState('Ananya');
  const [yourName, setYourName] = useState('Rahul');
  const [route, setRoute] = useState(() => parseRoute());
  const [loadedGift, setLoadedGift] = useState(null);
  const [loadingGift, setLoadingGift] = useState(false);

  const [threadLoader, setThreadLoader] = useState({ active: false, label: '' });
  const [craftingGift, setCraftingGift] = useState(null);
  const transitionTimerRef = useRef(null);

  useEffect(() => {
    const handleLocationChange = () => {
      setCraftingGift(null);
      setRoute(parseRoute());
    };
    window.addEventListener('popstate', handleLocationChange);
    window.addEventListener('hashchange', handleLocationChange);
    return () => {
      window.removeEventListener('popstate', handleLocationChange);
      window.removeEventListener('hashchange', handleLocationChange);
      if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (route.view === 'reveal' && route.gift?.themeId) {
      setTheme(route.gift.themeId);
    }
  }, [route, setTheme]);

  useEffect(() => {
    if (route.view === 'reveal-id' && route.giftId) {
      setLoadingGift(true);
      loadGiftById(route.giftId).then((record) => {
        setLoadedGift(record);
        setLoadingGift(false);
      });
    } else {
      setLoadedGift(null);
    }
  }, [route]);

  const runWithHeartThread = (label, callback) => {
    if (transitionTimerRef.current) clearTimeout(transitionTimerRef.current);
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

    if (reducedMotion) {
      callback();
      return;
    }

    setThreadLoader({ active: true, label });
    transitionTimerRef.current = setTimeout(() => {
      callback();
      setTimeout(() => {
        setThreadLoader({ active: false, label: '' });
      }, 140);
    }, 680);
  };

  const navigateHome = (scrollAnchor) => {
    setCraftingGift(null);
    window.history.pushState({}, '', '/');
    setRoute({ view: 'home' });
    if (typeof scrollAnchor === 'string' && scrollAnchor) {
      setTimeout(() => {
        document.getElementById(scrollAnchor)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const navigateBuilder = (occasionId = 'birthday') => {
    const occ = getOccasionById(occasionId);
    runWithHeartThread(`Opening ${occ.label} studio…`, () => {
      setCraftingGift(null);
      window.history.pushState({}, '', `/build/${occasionId}`);
      setRoute({ view: 'builder', occasionId });
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  const launchRevealRoute = (gift, encodedHash) => {
    if (encodedHash) {
      window.history.pushState({}, '', `/open#data=${encodedHash}`);
    } else if (gift?.id?.startsWith('preview-')) {
      window.history.pushState({}, '', `/preview/${gift.occasion || 'birthday'}`);
    } else if (gift?.id) {
      window.history.pushState({}, '', `/gift/${gift.id}`);
    }
    setRoute({ view: 'reveal', gift });
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const navigateOpenGift = (gift, encodedHash) => {
    const showChecklist = Boolean(gift?.id?.startsWith('preview-'));
    if (showChecklist) {
      runWithHeartThread(`Wrapping ${gift.theirName || 'your'} surprise…`, () => {
        setCraftingGift({ gift, encodedHash });
        window.scrollTo({ top: 0, behavior: 'auto' });
      });
      return;
    }

    runWithHeartThread(`Unwrapping ${gift?.theirName || 'your'} keepsake…`, () => {
      launchRevealRoute(gift, encodedHash);
    });
  };

  const handleUnwrapHeroDemo = () => {
    const occ = getOccasionById('girlfriend');
    const demoGift = {
      id: 'demo-preview',
      occasion: 'girlfriend',
      theirName: theirName.trim() || 'Ananya',
      yourName: yourName.trim() || 'Rahul',
      message: occ.defaultMessage,
      pin: '',
      pinHint: '',
      stages: ['bow', 'tree', 'letter'],
      photos: occ.defaultPhotos,
    };
    runWithHeartThread(`Unwrapping ${demoGift.theirName}'s keepsake…`, () => {
      setRoute({ view: 'reveal', gift: demoGift });
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
  };

  let content = null;

  if (craftingGift) {
    content = (
      <CraftingChecklistScreen
        gift={craftingGift.gift}
        onDone={() => {
          const { gift, encodedHash } = craftingGift;
          setCraftingGift(null);
          launchRevealRoute(gift, encodedHash);
        }}
      />
    );
  } else if (route.view === 'reveal') {
    content = (
      <GiftReveal
        gift={route.gift}
        onCreateOwn={() => navigateHome()}
      />
    );
  } else if (route.view === 'malformed-link') {
    content = (
      <div className="min-h-[100dvh] bg-[var(--bg-reveal)] text-white flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-x-hidden">
        <div className="w-full max-w-md rounded-3xl bg-[var(--bg-reveal-card)] border border-white/15 p-6 sm:p-8 shadow-2xl space-y-4">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent-bright)] font-semibold">
            DilSeLink Keepsake
          </p>
          <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold">
            {route.isPreviewRefresh
              ? 'Your live preview session expired on refresh'
              : 'This surprise link looks incomplete or damaged'}
          </h1>
          <p className="text-sm text-[#ddd4df] leading-relaxed">
            {route.isPreviewRefresh
              ? 'Head back to the builder to preview again or generate your permanent free shareable link.'
              : 'Sometimes messaging apps clip very long links. Ask the sender to re-copy their magic link or QR card, or create your own free gift below.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigateHome()}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold cursor-pointer shadow-lg"
            >
              Create a Free Gift ✨
            </button>
          </div>
        </div>
      </div>
    );
  } else if (route.view === 'reveal-id') {
    if (loadingGift) {
      content = (
        <div className="min-h-[100dvh] bg-[var(--bg-reveal)] text-white flex items-center justify-center p-6">
          <p className="font-serif-editorial text-xl text-amber-100">Unwrapping your keepsake…</p>
        </div>
      );
    } else if (!loadedGift) {
      content = (
        <div className="min-h-[100dvh] bg-[var(--bg-reveal)] text-white flex flex-col items-center justify-center p-4 sm:p-6 text-center overflow-x-hidden">
          <div className="w-full max-w-md rounded-3xl bg-[var(--bg-reveal-card)] border border-white/15 p-6 sm:p-8 shadow-2xl space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent-bright)] font-semibold">
              DilSeLink Keepsake
            </p>
            <h1 className="font-serif-editorial text-2xl sm:text-3xl font-semibold">
              This keepsake link wasn’t found on this device
            </h1>
            <p className="text-sm text-[#ddd4df] leading-relaxed">
              Ask the sender for their full <code className="text-[var(--color-accent-bright)]">/open#g=...</code> or <code className="text-[var(--color-accent-bright)]">/open#data=...</code> magic link so it opens on any phone and browser.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => navigateHome()}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-[var(--color-primary-contrast)] text-sm font-semibold cursor-pointer shadow-lg"
              >
                Create a Free Gift ✨
              </button>
            </div>
          </div>
        </div>
      );
    } else {
      content = <GiftReveal gift={loadedGift} onCreateOwn={() => navigateHome()} />;
    }
  } else if (route.view === 'builder') {
    content = (
      <Builder
        initialOccasionId={route.occasionId}
        theirName={theirName}
        setTheirName={setTheirName}
        yourName={yourName}
        setYourName={setYourName}
        onSelectOccasion={navigateBuilder}
        onGoHome={navigateHome}
        onOpenGift={navigateOpenGift}
      />
    );
  } else {
    content = (
      <Home
        theirName={theirName}
        setTheirName={setTheirName}
        yourName={yourName}
        setYourName={setYourName}
        onSelectOccasion={navigateBuilder}
        onUnwrapDemo={handleUnwrapHeroDemo}
        onGoHome={navigateHome}
      />
    );
  }

  return (
    <>
      {content}
      <HeartThreadTransition active={threadLoader.active} label={threadLoader.label} />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
