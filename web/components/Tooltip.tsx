'use client';
import { useCallback, useRef, useState } from 'react';

export interface TipState { x: number; y: number; titulo: string; linhas: string[] }

/** Tooltip posicionado dentro do container do gráfico. Sem animação: aparece e some na hora. */
export function useTooltip() {
  const ref = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<TipState | null>(null);
  const mostrar = useCallback((e: React.PointerEvent | React.FocusEvent, titulo: string, linhas: string[]) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    let x: number, y: number;
    if ('clientX' in e) {
      x = e.clientX - box.left;
      y = e.clientY - box.top;
    } else {
      const r = (e.target as Element).getBoundingClientRect();
      x = r.left + r.width / 2 - box.left;
      y = r.top - box.top;
    }
    setTip({ x, y, titulo, linhas });
  }, []);
  const esconder = useCallback(() => setTip(null), []);
  const largura = ref.current?.clientWidth ?? 0;
  const el = tip ? (
    <div
      className="tip"
      style={{ left: Math.min(Math.max(tip.x + 14, 0), Math.max(largura - 260, 0)), top: tip.y + 14 }}
      role="status"
    >
      <b>{tip.titulo}</b>
      {tip.linhas.map((l) => (
        <div key={l}>{l}</div>
      ))}
    </div>
  ) : null;
  return { ref, mostrar, esconder, el };
}
