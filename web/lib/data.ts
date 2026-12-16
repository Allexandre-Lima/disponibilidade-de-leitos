import bloqueiosRaw from '@/data/bloqueios-2026-11.json';
import gapsRaw from '@/data/gaps-2026-11.json';
import planoRaw from '@/data/plano-5w2h.json';
import type { Acao5W2H, Bloqueio, Gap, HospitalId } from './types';

export const HOSPITAIS: { id: HospitalId; nome: string; sigla: string; logo: string }[] = [
  { id: 'HMC', nome: 'Hospital São Marcelino Champagnat', sigla: 'HMC', logo: 'logos/hmc.svg' },
  { id: 'HUC', nome: 'Hospital Universitário Cajuru', sigla: 'HUC', logo: 'logos/huc.svg' },
];

// Base atual: bloqueios confirmados no HMC em novembro/2026 (grupo "Bloqueio Quartos HMC").
export const BLOQUEIOS: Bloqueio[] = (bloqueiosRaw as Bloqueio[]).map((b) => ({ ...b, hospital: b.hospital ?? 'HMC' }));
export const GAPS = gapsRaw as Gap[];
export const PLANO = planoRaw as Acao5W2H[];
export const PERIODO = { rotulo: 'Novembro/2026', inicio: new Date(2026, 10, 1), fim: new Date(2026, 11, 1) };
export const EMPRESA = { nome: 'Veman engenharia e manutenção', sigla: 'VEMAN', logo: 'logos/veman.svg' };
