'use client';

import { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useProgressStore } from '@/store/progress-store';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useProgressStore((s) => s.theme);

  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      const isDark = theme === 'dark' || (theme === 'system' && prefersDark);
      root.classList.toggle('dark', isDark);
    };
    apply();
    if (theme === 'system' && window.matchMedia) {
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', apply);
      return () => mql.removeEventListener('change', apply);
    }
  }, [theme]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
