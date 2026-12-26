import { useEffect, useState, type ReactNode } from 'react';
import { MetronomeBar, SilentHint } from './MetronomeBar';
import { MetronomeProvider } from './MetronomeContext';
import { ChordsPage } from './pages/ChordsPage';
import { ExercisesPage } from './pages/ExercisesPage';
import { LearnPage } from './pages/LearnPage';
import { MetronomePage } from './pages/MetronomePage';
import { PracticePage } from './pages/PracticePage';
import { ScalesPage } from './pages/ScalesPage';
import { PracticeProvider } from './PracticeContext';
import { SessionChip } from './SessionChip';
import { useTheme } from './theme';

interface Route {
  id: string;
  /** Written on the gaffer-tape tab. */
  label: string;
  render: (sub?: string) => ReactNode;
}

// Route ids stay as they were, so saved links and bookmarks keep working.
const ROUTES: Route[] = [
  { id: 'practice', label: 'Path', render: (sub) => <PracticePage sub={sub} /> },
  { id: 'metronome', label: 'Tempo', render: () => <MetronomePage /> },
  { id: 'chords', label: 'Chords', render: () => <ChordsPage /> },
  { id: 'scales', label: 'Scales', render: () => <ScalesPage /> },
  { id: 'exercises', label: 'Drills', render: (sub) => <ExercisesPage sub={sub} /> },
  { id: 'learn', label: 'Learn', render: (sub) => <LearnPage sub={sub} /> },
];

/** Each strip of tape sits a little crooked, the way it does on a real pedalboard. */
const TILT = [-1.5, 1, -0.6, 1.4, -1.1, 0.7];

// Hash routing (#/learn/intervals): reload keeps your page, the back button works,
// and it needs no server config on GitHub Pages.
function useRoute(): { route: Route; sub?: string } {
  const read = () => location.hash.replace(/^#\/?/, '');
  const [hash, setHash] = useState(read);
  useEffect(() => {
    const on = () => {
      setHash(read());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  const [id, sub] = hash.split('/');
  return { route: ROUTES.find((r) => r.id === id) ?? ROUTES[0], sub };
}

function TapeNav({ route, where }: { route: Route; where: 'top' | 'bottom' }) {
  return (
    <nav className={`tape-nav ${where}`} aria-label="Sections">
      {ROUTES.map((r, i) => (
        <a
          key={r.id}
          href={`#/${r.id}`}
          className={r === route ? 'on' : ''}
          aria-current={r === route ? 'page' : undefined}
          style={{ rotate: `${TILT[i]}deg` }}
        >
          {r.label}
        </a>
      ))}
    </nav>
  );
}

function ThemeSwitch() {
  const [theme, flip] = useTheme();
  const day = theme === 'day';
  return (
    <button type="button" className="theme-switch" role="switch" aria-checked={day} aria-label="Daylight board" onClick={flip}>
      <span className={day ? '' : 'on'} aria-hidden="true">
        ☾ Night
      </span>
      <span className={`slide${day ? ' right' : ''}`} aria-hidden="true">
        <i />
      </span>
      <span className={day ? 'on' : ''} aria-hidden="true">
        Day ☀
      </span>
    </button>
  );
}

export function App() {
  const { route, sub } = useRoute();
  return (
    <MetronomeProvider>
      <PracticeProvider>
        <div className="app">
          <header className="top">
            <span className="brand">Fret Buddy</span>
            <ThemeSwitch />
          </header>
          <TapeNav route={route} where="top" />
          <main>{route.render(sub)}</main>
          <footer className="bottom">
            <SilentHint />
            {/* The Path pedal shows its own clock; its notes and every other tab get the strip. */}
            {(route.id !== 'practice' || sub) && <SessionChip />}
            {/* The Tempo tab is the full pedal; everywhere else a mini one keeps the click at hand. */}
            {route.id !== 'metronome' && <MetronomeBar />}
            <TapeNav route={route} where="bottom" />
          </footer>
        </div>
      </PracticeProvider>
    </MetronomeProvider>
  );
}
