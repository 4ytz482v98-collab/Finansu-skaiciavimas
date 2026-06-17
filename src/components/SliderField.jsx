import { useEffect, useRef, useState } from 'react';

export default function SliderField({ label, value, min, max, step, suffix = '', onChange, decimals = 0 }) {
  // Local text buffer so the user can freely type (including clearing the
  // field, typing a leading decimal separator, etc.) without the slider
  // fighting back on every keystroke. We only commit to the real value
  // on blur/Enter, and resync if the value changes from outside (slider drag).
  const [text, setText] = useState(() => formatDisplay(value, decimals));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(formatDisplay(value, decimals));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, focused]);

  // While focused: plain digits, no thousands separators, so the cursor
  // and selection behave predictably as the user types.
  // While blurred: thousands separators for readability.
  function formatDisplay(v, d) {
    const fixed = d > 0 ? v.toFixed(d) : String(Math.round(v));
    const [intPart, decPart] = fixed.split('.');
    const withSep = parseInt(intPart, 10).toLocaleString('lt-LT');
    return decPart ? `${withSep},${decPart}` : withSep;
  }

  function formatPlain(v, d) {
    return d > 0 ? v.toFixed(d).replace('.', ',') : String(Math.round(v));
  }

  function commit() {
    const normalized = text.replace(/\s/g, '').replace(',', '.').replace(/[^0-9.\-]/g, '');
    const parsed = parseFloat(normalized);
    if (!isNaN(parsed)) {
      onChange(parsed);
      setText(formatDisplay(parsed, decimals));
    } else {
      setText(formatDisplay(value, decimals));
    }
  }

  // Slider stays clamped to its own range, but if the typed value exceeds
  // it, the slider thumb just sits at its end — the real value (used in
  // calculations and shown in the number field) is not clamped.
  const sliderValue = Math.min(max, Math.max(min, value));

  return (
    <div className="slider-field">
      <div className="slider-field__head">
        <span className="slider-field__label">{label}</span>
        <span className="slider-field__input-wrap">
          <input
            type="text"
            inputMode="decimal"
            className="slider-field__input mono-num"
            value={text}
            onFocus={(e) => {
              setFocused(true);
              setText(formatPlain(value, decimals));
              // select all so typing a new number is a single keystroke
              requestAnimationFrame(() => e.target.select());
            }}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => {
              setFocused(false);
              commit();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.currentTarget.blur();
              }
            }}
            aria-label={label}
          />
          {suffix && <span className="slider-field__suffix">{suffix.trim()}</span>}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={sliderValue}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        aria-label={`${label} (slankiklis)`}
      />
    </div>
  );
}
