import { useEffect, useState } from 'react';

// Recharts' ResponsiveContainer measures its parent's width via
// ResizeObserver on mount. Right after a tab switch, that first
// measurement can race the browser's layout pass and lock in a width
// that's narrower than the final settled layout, leaving charts that
// render short. Delaying the chart's first paint by a frame or two
// guarantees layout has settled before Recharts ever measures it.
export default function useChartReady() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(false);
    let raf2;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setReady(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2) cancelAnimationFrame(raf2);
    };
  }, []);

  return ready;
}
