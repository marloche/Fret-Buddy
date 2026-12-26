// The big chrome stomp switch, with its status LED above and a caption below.
export function Footswitch({
  onClick,
  label,
  caption,
  on = false,
  size = 'lg',
  led = true,
  disabled,
}: {
  onClick: () => void;
  /** What it does, for screen readers ("Start", "Stop"). */
  label: string;
  caption?: string;
  /** Light above the switch: red while running, green ('ok') when something is done. */
  on?: boolean | 'ok';
  size?: 'sm' | 'md' | 'lg';
  led?: boolean;
  disabled?: boolean;
}) {
  return (
    <div className={`footswitch-wrap ${size}`}>
      {led && <span className={`led${on === 'ok' ? ' ok' : on ? ' on' : ''}`} aria-hidden="true" />}
      <button type="button" className="footswitch" onClick={onClick} aria-label={label} disabled={disabled} />
      {caption && <span className="silk">{caption}</span>}
    </div>
  );
}
