'use client';
import { useRef } from 'react';
import { gsap, useGSAP, MQ, prepararGsap } from '@/lib/motion';

/**
 * Revela um gráfico da esquerda para a direita (clip-path) na primeira vez que ele aparece.
 * Troca de aba não anima de novo; com movimento reduzido, só opacidade.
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
          const mm = gsap.matchMedia();
          mm.add(MQ.movimento, () => {
            gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.6, ease: 'emilOut', clearProps: 'clipPath' });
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
