import { useCallback, useEffect, useState } from 'react';

export type ThemeChoice = 'system' | 'light' | 'dark';
const KEY = 'trashform-theme';

function read(): ThemeChoice {
  try {
    const v = localStorage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  } catch {
    return 'system';
  }
}

function apply(choice: ThemeChoice) {
  const root = document.documentElement;
  if (choice === 'system') delete root.dataset.theme;
  else root.dataset.theme = choice;
  try {
    if (choice === 'system') localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    /* private mode: theme still applies for this visit */
  }
  window.dispatchEvent(new Event('trashform:theme'));
}

export function useTheme() {
  const [choice, setChoice] = useState<ThemeChoice>(read);

  useEffect(() => apply(choice), [choice]);

  /** Switch themes, revealing the new one as a circle from (x, y) where supported. */
  const change = useCallback((next: ThemeChoice, origin?: { x: number; y: number }) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduced || !origin) {
      setChoice(next);
      return;
    }
    const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    const style = document.documentElement.style;
    style.setProperty('--vt-x', `${origin.x}px`);
    style.setProperty('--vt-y', `${origin.y}px`);
    style.setProperty('--vt-r', `${r}px`);
    doc.startViewTransition(() => {
      apply(next);
      setChoice(next);
    });
  }, []);

  return { choice, change };
}
