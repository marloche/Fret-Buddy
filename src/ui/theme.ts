// Night (dark pedalboard) or Day (plywood board). Follows the phone until you flip the switch;
// then your choice is saved. index.html applies the saved choice before the first paint, so there's no flash.
import { useEffect, useSyncExternalStore } from 'react';
import { load, save } from '../store';

export type Theme = 'night' | 'day';
const KEY = 'theme';
/** Browser bar color per board, so the phone's status bar matches. */
const BAR: Record<Theme, string> = { night: '#17150f', day: '#d8b98c' };

const media = () => window.matchMedia('(prefers-color-scheme: dark)');
const system = (): Theme => (media().matches ? 'night' : 'day');

let choice: Theme | null = load<Theme | null>(KEY, null);
const listeners = new Set<() => void>();
const current = (): Theme => choice ?? system();

function apply() {
  const t = current();
  document.documentElement.dataset.theme = t;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', BAR[t]);
  listeners.forEach((fn) => fn());
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function useTheme(): [Theme, () => void] {
  const theme = useSyncExternalStore(subscribe, current);
  useEffect(() => {
    apply();
    // While you haven't chosen, follow the phone switching dark mode on and off.
    const m = media();
    m.addEventListener('change', apply);
    return () => m.removeEventListener('change', apply);
  }, []);
  const flip = () => {
    choice = current() === 'night' ? 'day' : 'night';
    save(KEY, choice);
    apply();
  };
  return [theme, flip];
}
