'use client';
import { gsap } from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { useGSAP } from '@gsap/react';

let pronto = false;
/** Registra plugins e as curvas do Emil Kowalski uma única vez (só no cliente). */
export function prepararGsap() {
  if (pronto || typeof window === 'undefined') return;
  gsap.registerPlugin(useGSAP, CustomEase);
  CustomEase.create('emilOut', '0.23, 1, 0.32, 1');
  CustomEase.create('emilInOut', '0.77, 0, 0.175, 1');
  pronto = true;
}

export const MQ = {
  movimento: '(prefers-reduced-motion: no-preference)',
  reduzido: '(prefers-reduced-motion: reduce)',
};

export { gsap, useGSAP };
