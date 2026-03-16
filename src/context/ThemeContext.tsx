'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type ThemeMode = 'light' | 'dark' | 'system';

interface ThemeContextType {
  theme: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Helper function to get initial theme synchronously
const getInitialTheme = (): { theme: ThemeMode; resolvedTheme: 'light' | 'dark' } => {
  if (typeof window === 'undefined') {
    // Server-side: default to light
    return { theme: 'system', resolvedTheme: 'light' };
  }

  const savedTheme = localStorage.getItem('theme') as ThemeMode | null;
  const theme = savedTheme || 'system';

  let resolvedTheme: 'light' | 'dark' = 'light';

  if (theme === 'system') {
    resolvedTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } else {
    resolvedTheme = theme;
  }

  return { theme, resolvedTheme };
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialState = getInitialTheme();
  const [theme, setTheme] = useState<ThemeMode>(initialState.theme);
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>(initialState.resolvedTheme);

  useEffect(() => {
    // Apply the initial theme class immediately
    const root = window.document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  useEffect(() => {
    const root = window.document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      let current: 'light' | 'dark' = 'light';
      
      if (theme === 'system') {
        current = mediaQuery.matches ? 'dark' : 'light';
      } else {
        current = theme;
      }

      setResolvedTheme(current);
      
      if (current === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
      
      localStorage.setItem('theme', theme);
    };

    applyTheme();

    const listener = () => {
      if (theme === 'system') applyTheme();
    };

    mediaQuery.addEventListener('change', listener);
    return () => mediaQuery.removeEventListener('change', listener);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
