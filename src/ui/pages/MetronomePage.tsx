// The Tempo tab: the full metronome pedal, a speed-trainer pedal, and the gap-click sheet.
// The engine itself lives in MetronomeContext.
import { useState } from 'react';
import { ledText } from '../../logic/sevenSeg';
import { BPM_MAX, BPM_MIN, SUBDIVISIONS, TIME_SIGS, type CountIn, type Gap, type Subdivision } from '../../logic/tempo';
import type { Trainer } from '../../logic/trainer';
import { BeatDots, PhaseLine } from '../BeatDots';
import { useMetronome } from '../MetronomeContext';
import { Footswitch } from '../parts/Footswitch';
import { Knob } from '../parts/Knob';
import { LedDigits } from '../parts/LedDigits';
import { Lamps, Pedal, PedalName } from '../parts/Pedal';
import { Stepper } from '../parts/Stepper';
import { Toggle } from '../parts/Toggle';
import { useRepeatPress } from '../useRepeatPress';

const COUNT_INS: { value: CountIn; label: string }[] = [
  { value: 0, label: '0' },
  { value: 1, label: '1' },
  { value: 2, label: '2' },
];
const OFF_ON = [
  { value: false, label: 'Off' },
  { value: true, label: 'On' },
];

export function MetronomePage() {
  const m = useMetronome();
  const s = m.settings;
  const setTrainer = (patch: Partial<Trainer>) => m.update({ trainer: { ...s.trainer, ...patch } });
  const setGap = (patch: Partial<Gap>) => m.update({ gap: { ...s.gap, ...patch } });
  const minus = useRepeatPress(() => m.nudge(-1), () => m.nudge(-5));
  const plus = useRepeatPress(() => m.nudge(1), () => m.nudge(5));
  const clicks = SUBDIVISIONS.find((d) => d.value === s.subdivision)?.label ?? '';

  return (
    <div className="page">
      <Pedal color="amber" label="Tempo pedal" jacks className="tempo-pedal">
        <div className="bpm-row">
          <button className="rubber" aria-label="Slower (hold for −5)" {...minus}>
            −
          </button>
          <BpmDisplay bpm={s.bpm} onCommit={m.setBpm} />
          <button className="rubber" aria-label="Faster (hold for +5)" {...plus}>
            +
          </button>
        </div>
        <BeatDots large />
        <PhaseLine />

        <div className="knob-row">
          <Knob
            label="Volume"
            size="sm"
            value={s.volume}
            min={0}
            max={1}
            step={0.05}
            big={0.25}
            pxPerStep={6}
            valueText={`${Math.round(s.volume * 100)}%`}
            readout={`${Math.round(s.volume * 10)}`}
            onChange={(v) => m.update({ volume: v })}
          />
          <Knob label="Tempo" size="lg" value={s.bpm} min={BPM_MIN} max={BPM_MAX} valueText={`${s.bpm} BPM`} onChange={m.setBpm} />
          <Knob
            label="Clicks"
            size="sm"
            value={s.subdivision}
            min={1}
            max={4}
            big={1}
            pxPerStep={24}
            valueText={`${clicks} per beat`}
            readout={clicks}
            onChange={(v) => m.update({ subdivision: v as Subdivision })}
          />
        </div>

        <Lamps label="Time signature" columns={6} value={s.timeSig} options={TIME_SIGS.map((t) => ({ value: t.id, label: t.id }))} onChange={(id) => m.update({ timeSig: id })} />

        <div className="toggle-row">
          <Toggle label="Count-in" options={COUNT_INS} value={s.countIn} onChange={(v) => m.update({ countIn: v })} />
          <Toggle label="Gap" options={OFF_ON} value={s.gap.enabled} onChange={(v) => setGap({ enabled: v })} />
          <Toggle label="Accent" options={OFF_ON} value={s.accent} onChange={(v) => m.update({ accent: v })} />
        </div>

        <PedalName name="Tempo" model="Time keeper · FB-1" />

        <div className="stomp-row">
          <Footswitch size="md" led={false} onClick={m.tap} label="Tap tempo" caption="Tap" />
          <Footswitch size="lg" onClick={m.toggle} on={m.playing} label={m.playing ? 'Stop' : 'Start'} caption={m.playing ? 'Stomp to stop' : 'Stomp to start'} />
        </div>
      </Pedal>
      <p className="board-note keys-hint">
        Keys: <kbd>Space</kbd> start/stop · <kbd>↑</kbd>
        <kbd>↓</kbd> ±1 (<kbd>Shift</kbd> ±5) · <kbd>T</kbd> tap. Drag a knob up or down to turn it.
      </p>

      <Pedal color="green" label="Speed trainer pedal" className="ramp-pedal">
        <div className="pedal-head">
          <PedalName name="Ramp" model="Speed trainer · FB-1R" />
          <Toggle label="Speed up automatically" options={OFF_ON} value={s.trainer.enabled} onChange={(v) => setTrainer({ enabled: v })} />
        </div>
        <div className={`stepper-grid${s.trainer.enabled ? '' : ' dim'}`}>
          <Stepper label="Start" unit="BPM" value={s.trainer.start} min={BPM_MIN} max={BPM_MAX} onChange={(v) => setTrainer({ start: v })} />
          <Stepper label="Target" unit="BPM" value={s.trainer.target} min={BPM_MIN} max={BPM_MAX} onChange={(v) => setTrainer({ target: v })} />
          <Stepper label="Step" unit="BPM" value={s.trainer.step} min={1} max={50} onChange={(v) => setTrainer({ step: v })} />
          <Stepper label="Bars" unit="bars per step" value={s.trainer.barsPerStep} min={1} max={64} onChange={(v) => setTrainer({ barsPerStep: v })} />
        </div>
        <p className="silk-text">
          Starts at {s.trainer.start} BPM and adds {s.trainer.step} every {s.trainer.barsPerStep} {s.trainer.barsPerStep === 1 ? 'bar' : 'bars'} until{' '}
          {s.trainer.target}. Stomp the Tempo pedal to begin from the start BPM.
          {m.playing && s.trainer.enabled && <strong> Reached: {m.peakBpm} BPM.</strong>}
        </p>
      </Pedal>

      <article className="paper sheet">
        <span className="clip" aria-hidden="true" />
        <h2 className="sheet-title">Gap: test your inner clock</h2>
        <p>
          With <strong>GAP</strong> on, the click plays {s.gap.playBars} {s.gap.playBars === 1 ? 'bar' : 'bars'}, then drops out for{' '}
          {s.gap.muteBars} {s.gap.muteBars === 1 ? 'bar' : 'bars'} and the lights go dark. Keep playing and counting. If you're still on
          the beat when it comes back, your time is solid. Works with the speed trainer.
        </p>
        <div className="stepper-grid two">
          <Stepper look="ink" label="Bars with click" value={s.gap.playBars} min={1} max={16} onChange={(v) => setGap({ playBars: v })} />
          <Stepper look="ink" label="Silent bars" value={s.gap.muteBars} min={1} max={16} onChange={(v) => setGap({ muteBars: v })} />
        </div>
        <p className="small muted">In 6/8 and 7/8 the BPM counts eighth notes.</p>
      </article>
    </div>
  );
}

/** The red LED tempo window. Tap it to type an exact tempo; applies on Enter or when you tap away. */
function BpmDisplay({ bpm, onCommit }: { bpm: number; onCommit: (v: number) => void }) {
  // A draft while typing, so "1" on the way to "120" isn't clamped to 20.
  const [draft, setDraft] = useState<string | null>(null);
  const commit = () => {
    if (draft !== null && draft.trim() !== '' && Number.isFinite(Number(draft))) onCommit(Number(draft));
    setDraft(null);
  };
  if (draft !== null) {
    return (
      <div className="led-window big editing">
        <input
          type="number"
          inputMode="numeric"
          min={BPM_MIN}
          max={BPM_MAX}
          value={draft}
          aria-label="Type a tempo in BPM"
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
            if (e.key === 'Escape') setDraft(null);
          }}
        />
        <span className="led-unit">BPM</span>
      </div>
    );
  }
  return (
    <button type="button" className="led-window big" aria-label={`${bpm} BPM. Tap to type a tempo.`} onClick={() => setDraft(String(bpm))}>
      <LedDigits text={ledText(bpm, 3)} />
      <span className="led-unit">BPM</span>
    </button>
  );
}
