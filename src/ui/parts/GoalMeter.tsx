/** Ten-segment LED bar toward a goal. Green all the way: red at the end would look like an error. */
export function GoalMeter({ value, target, label }: { value: number; target: number; label: string }) {
  const lit = Math.floor((value / target) * 10);
  return (
    <div className="led-meter" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={target} aria-valuenow={value}>
      {Array.from({ length: 10 }, (_, i) => (
        <i key={i} className={i < lit ? 'g' : ''} />
      ))}
    </div>
  );
}
