import { useEffect, useRef, useState } from 'react';

// Animates a number rolling from its previous value to the new one.
// This is the app's signature interaction — every result "ticks" like a
// live instrument reading rather than snapping instantly.
export default function NumberTicker({ value, suffix = '', prefix = '', decimals = 0 }) {
  const [display, setDisplay] = useState(value);
  const rafRef = useRef(null);
  const fromRef = useRef(value);

  useEffect(() => {
    const from = fromRef.current;
    const to = value;
    if (from === to) return;

    const duration = 420;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = from + (to - from) * eased;
      setDisplay(current);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = to;
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [value]);

  const formatted = display.toLocaleString('lt-LT', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <span className="mono-num">
      {prefix}{formatted}{suffix}
    </span>
  );
}
