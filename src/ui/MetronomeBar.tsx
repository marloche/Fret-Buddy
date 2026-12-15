// The mini pedal on every tab except Tempo: beat LEDs in the display, BPM with −/+, tap, and a footswitch.
import { ledText } from '../logic/sevenSeg';
import { BeatDots, BpmLabel } from './BeatDots';
import { useMetronome } from './MetronomeContext';
import { Footswitch } from './parts/Footswitch';
import { LedDigits } from './parts/LedDigits';
import { useRepeatPress } from './useRepeatPress';

export function MetronomeBar() {
  const m = useMetronome();
  const minus = useRepeatPress(() => m.nudge(-1), () => m.nudge(-5));
  const plus = useRepeatPress(() => m.nudge(1), () => m.nudge(5));
  return (
    <div className="mini-pedal" role="region" aria-label="Metronome">
      <button className="rubber" aria-label="Slower (hold for −5)" {...minus}>
        −
      </button>
      <div className="led-window mini" role="img" aria-label={`${m.settings.bpm} BPM`}>
        <LedDigits text={ledText(m.settings.bpm, 3)} />
        <div className="mini-under">
          <BeatDots />
          <BpmLabel fallback={m.settings.trainer.enabled ? 'BPM ↗' : 'BPM'} />
        </div>
      </div>
      <button className="rubber" aria-label="Faster (hold for +5)" {...plus}>
        +
      </button>
      <button className="rubber tap" onClick={m.tap} aria-label="Tap tempo">
        TAP
      </button>
      <Footswitch size="sm" onClick={m.toggle} label={m.playing ? 'Stop' : 'Start'} on={m.playing} />
    </div>
  );
}

/** One-time iPhone tip, shown the first time the click starts. */
export function SilentHint() {
  const m = useMetronome();
  if (!m.silentHint) return null;
  return (
    <div className="hint paper-note" role="status">
      No sound? Turn up the volume. On older iPhones, also turn off the silent switch.
      <button className="link" onClick={m.dismissSilentHint}>
        Got it
      </button>
    </div>
  );
}
