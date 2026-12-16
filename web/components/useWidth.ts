'use client';
import { useEffect, useState } from 'react';

export function useWidth(ref: React.RefObject<HTMLElement | null>, inicial = 900) {
  const [w, setW] = useState(inicial);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(320, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return w;
}
