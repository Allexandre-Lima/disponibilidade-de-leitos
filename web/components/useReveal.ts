'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ, prepararGsap } from '@/lib/motion';

/**
 * Na primeira vez que o gráfico aparece na tela, as barras crescem a partir da base
 * em onda curta (ordem de leitura, de cima para baixo / esquerda para direita).
 * Barras horizontais: [data-bar]; colunas: [data-col]. Sem barras marcadas, revela por clip-path.
 * Não repete ao trocar de aba; com movimento reduzido, só opacidade.
 */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const feito = useRef(false);
  useGSAP(
    () => {
      prepararGsap();
      const el = ref.current;
      if (!el || feito.current) return;
      const io = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          io.disconnect();
          feito.current = true;
          const barras = el.querySelectorAll('[data-bar]');
          const colunas = el.querySelectorAll('[data-col]');
          const mm = gsap.matchMedia();
          mm.add(MQ.movimento, () => {
            if (barras.length || colunas.length) {
              const each = Math.min(0.04, 0.45 / Math.max(barras.length, colunas.length, 1));
              if (barras.length)
                gsap.from(barras, { scaleX: 0.02, transformOrigin: '0% 50%', duration: 0.55, ease: 'emilOut', stagger: { each, ease: 'power1.in' }, clearProps: 'transform' });
              if (colunas.length)
                gsap.from(colunas, { scaleY: 0.02, transformOrigin: '50% 100%', duration: 0.5, ease: 'emilOut', stagger: { each, ease: 'power1.in' }, clearProps: 'transform' });
              gsap.from(el.querySelectorAll('[data-val]'), { opacity: 0, duration: 0.3, delay: 0.25, stagger: each });
            } else {
              gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'emilOut', clearProps: 'clipPath' });
            }
          });
          mm.add(MQ.reduzido, () => {
            gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.2, clearProps: 'opacity' });
          });
        },
        { threshold: 0.15 },
      );
      io.observe(el);
      return () => io.disconnect();
    },
    { scope: ref },
  );
  return ref;
}
