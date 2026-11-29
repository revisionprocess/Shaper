import { PALETTE } from '../model/palette';

/** The curated 20-colour palette. `value` null = nothing chosen / mixed. */
export function Swatches(props: {
  value: string | null;
  onChange: (key: string) => void;
  label: string;
  noneOption?: { selected: boolean; onSelect: () => void; label: string };
  disabled?: boolean;
}) {
  return (
    <div role="radiogroup" aria-label={props.label}>
      {props.noneOption && (
        <button
          type="button"
          role="radio"
          aria-checked={props.noneOption.selected}
          className={`swatch-none ${props.noneOption.selected ? 'is-selected' : ''}`}
          onClick={props.noneOption.onSelect}
        >
          <span className="mini-checker checker" />
          {props.noneOption.label}
        </button>
      )}
      <div className={`swatches ${props.disabled ? 'is-disabled' : ''}`}>
      {PALETTE.map((c) => (
        <button
          key={c.key}
          type="button"
          role="radio"
          aria-checked={props.value === c.key}
          className={`swatch ${props.value === c.key ? 'is-selected' : ''}`}
          style={{ background: c.hex }}
          data-tip={c.name}
          aria-label={c.name}
          onClick={() => props.onChange(c.key)}
        />
      ))}
      </div>
    </div>
  );
}
