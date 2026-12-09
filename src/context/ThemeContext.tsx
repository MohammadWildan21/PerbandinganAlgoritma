import React, { createContext, useContext, useEffect, useState } from 'react';

export type ThemeId = 'dark-futuristic' | 'midnight-blue' | 'purple-galaxy' | 'light';

export interface ThemeOption {
  id: ThemeId;
  label: string;
  swatch: [string, string, string];
  isDark: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'dark-futuristic',
    label: 'Dark Futuristic',
    swatch: ['#080D1A', '#3B82F6', '#22D3EE'],
    isDark: true,
  },
  {
    id: 'midnight-blue',
    label: 'Midnight Blue',
    swatch: ['#040914', '#2563EB', '#38BDF8'],
    isDark: true,
  },
  {
    id: 'purple-galaxy',
    label: 'Purple Galaxy',
    swatch: ['#0D0719', '#A855F7', '#EC4899'],
    isDark: true,
  },
  {
    id: 'light',
    label: 'Light Mode',
    swatch: ['#F4F7FC', '#2563EB', '#7C3AED'],
    isDark: false,
  },
];

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'dark-futuristic',
  setTheme: () => {},
  isDark: true,
});

const STORAGE_KEY = 'derangement-lab-theme';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as ThemeId | null;
      if (saved && THEME_OPTIONS.some((opt) => opt.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
    return 'dark-futuristic';
  });

  const currentOption = THEME_OPTIONS.find((t) => t.id === theme) ?? THEME_OPTIONS[0];

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (currentOption.isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme, currentOption.isDark]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme: setThemeState,
        isDark: currentOption.isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
