import React, { createContext, useContext, useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'dilselink_theme_v1';

export const THEMES = [
  {
    id: 'royal',
    label: 'Royal Velvet & Gold',
    shortLabel: 'Royal',
    description: 'Warm cream paper, royal wine seals & champagne gold',
    swatches: ['#fdf8f6', '#7e1d4b', '#d97706'],
    isDark: false,
  },
  {
    id: 'blush',
    label: 'Blush Rose & Cream',
    shortLabel: 'Blush',
    description: 'Soft cream paper, rose-crimson wax & blush accents',
    swatches: ['#fdf8f6', '#e11d48', '#f472b6'],
    isDark: false,
  },
  {
    id: 'midnight',
    label: 'Midnight Starlight',
    shortLabel: 'Midnight',
    description: 'Deep navy night sky, rose-gold & warm amber',
    swatches: ['#0f172a', '#fb7185', '#fbbf24'],
    isDark: true,
  },
];

const VALID_THEME_IDS = new Set(THEMES.map((t) => t.id));

function normalizeThemeId(raw) {
  if (raw === 'sunset') return 'blush';
  return VALID_THEME_IDS.has(raw) ? raw : 'royal';
}

export function getSavedTheme() {
  if (typeof window === 'undefined') return 'royal';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return normalizeThemeId(saved);
  } catch {
    return 'royal';
  }
}

export function applyThemeToDom(themeId) {
  const safeId = normalizeThemeId(themeId);
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', safeId);
    document.documentElement.classList.toggle('dark', safeId === 'midnight');
    document.documentElement.style.colorScheme = safeId === 'midnight' ? 'dark' : 'light';
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, safeId);
    } catch {
      // ignore storage errors
    }
  }
  return safeId;
}

const ThemeContext = createContext({
  themeId: 'royal',
  setTheme: () => {},
  cycleTheme: () => {},
  currentTheme: THEMES[0],
});

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(() => getSavedTheme());

  useEffect(() => {
    applyThemeToDom(themeId);
  }, [themeId]);

  const setTheme = (nextId) => {
    const safeId = normalizeThemeId(nextId);
    applyThemeToDom(safeId);
    setThemeId(safeId);
  };

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === themeId);
    const next = THEMES[(idx + 1) % THEMES.length];
    setTheme(next.id);
  };

  const currentTheme = THEMES.find((t) => t.id === themeId) || THEMES[0];

  return React.createElement(
    ThemeContext.Provider,
    { value: { themeId, setTheme, cycleTheme, currentTheme } },
    children
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
