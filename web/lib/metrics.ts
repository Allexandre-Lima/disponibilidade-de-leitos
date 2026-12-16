import { mean, sum, max } from 'd3-array';
import type { Bloqueio } from './types';
import { parseDataHora } from './format';

const h = (b: Bloqueio) => b.horas_indisponivel ?? 0;
const ex = (b: Bloqueio) => b.horas_excedentes ?? 0;
const r1 = (v: number) => Math.round(v * 10) / 10;

export interface Kpis {
  total: number;
  horas: number;
  mediaH: number;
  utiN: number;
  utiHoras: number;
  utiPctN: number;
  utiPctH: number;
  utiPctExc: number;
  utiMediaH: number;
  intMediaH: number;
  comPrazo: number;
  noPrazo: number;
  pctPrazo: number;
  horasExc: number;
  esperaProgH: number;
  esperaCorrH: number;
  top4: Bloqueio[];
  top4Pct: number;
  regCompletoPct: number;
  regIncompletoPctH: number;
  indevidoH: number;
  parcialH: number;
  concluidos: number;
  aprovN: number;
  aprovBase: number;
  aprovPct: number;
  aprovHoras: number;
  extrasN: number;
}

export function calcularKpis(bs: Bloqueio[]): Kpis {
  const n = bs.length;
  const H = sum(bs, h);
  const EX = sum(bs, ex);
  const uti = bs.filter((b) => b.area === 'UTI');
  const int = bs.filter((b) => b.area !== 'UTI');
  const comPrazo = bs.filter((b) => b.no_prazo === 'Sim' || b.no_prazo === 'Não');
  const noPrazo = comPrazo.filter((b) => b.no_prazo === 'Sim').length;
  const espera = (tipo: string) => {
    const s = bs.filter((b) => b.tipo === tipo && b.horas_espera != null);
    return s.length ? r1(mean(s, (b) => b.horas_espera as number) ?? 0) : 0;
  };
  const reg = bs.filter((b) => b.registro !== 'Não se aplica');
  const top4 = [...bs].sort((a, b) => h(b) - h(a)).slice(0, 4);
  const safe = (a: number, b: number) => (b ? a / b : 0);
  return {
    total: n,
    horas: r1(H),
    mediaH: r1(safe(H, n)),
    utiN: uti.length,
    utiHoras: r1(sum(uti, h)),
    utiPctN: safe(uti.length, n),
    utiPctH: safe(sum(uti, h), H),
    utiPctExc: safe(sum(uti, ex), EX),
    utiMediaH: r1(mean(uti, h) ?? 0),
    intMediaH: r1(mean(int, h) ?? 0),
    comPrazo: comPrazo.length,
    noPrazo,
    pctPrazo: safe(noPrazo, comPrazo.length),
    horasExc: r1(EX),
    esperaProgH: espera('Programada'),
    esperaCorrH: espera('Corretiva urgente'),
    top4,
    top4Pct: safe(sum(top4, h), H),
    regCompletoPct: safe(reg.filter((b) => b.registro === 'Completo').length, reg.length),
    regIncompletoPctH: safe(sum(reg.filter((b) => b.registro !== 'Completo'), h), H),
    indevidoH: r1(sum(bs.filter((b) => b.status_entrega === 'Bloqueio indevido'), h)),
    parcialH: r1(sum(bs.filter((b) => b.status_entrega.startsWith('Parcial')), h)),
    concluidos: bs.filter((b) => b.status_entrega === 'Concluído').length,
    aprovN: bs.filter((b) => b.aproveitamento === 'Sim').length,
    aprovBase: bs.filter((b) => b.aproveitamento === 'Sim' || b.aproveitamento === 'Não').length,
    aprovPct: safe(bs.filter((b) => b.aproveitamento === 'Sim').length, bs.filter((b) => b.aproveitamento === 'Sim' || b.aproveitamento === 'Não').length),
    aprovHoras: r1(sum(bs.filter((b) => b.aproveitamento === 'Sim'), h)),
    extrasN: sum(bs, (b) => b.demandas_extras.length),
  };
}

export interface Grupo { grupo: string; bloqueios: number; horas: number; pctHoras: number; horasExc: number }
export function agrupar(bs: Bloqueio[], campo: 'area' | 'tipo'): Grupo[] {
  const H = sum(bs, h);
  const m = new Map<string, Bloqueio[]>();
  bs.forEach((b) => m.set(b[campo], [...(m.get(b[campo]) ?? []), b]));
  return [...m.entries()]
    .map(([grupo, rs]) => ({ grupo, bloqueios: rs.length, horas: r1(sum(rs, h)), pctHoras: H ? sum(rs, h) / H : 0, horasExc: r1(sum(rs, ex)) }))
    .sort((a, b) => b.horas - a.horas);
}

/** Leitos bloqueados ao meio-dia de cada dia do mês. */
export function simultaneos(bs: Bloqueio[], ano = 2026, mes = 10) {
  const dias = new Date(ano, mes + 1, 0).getDate();
  const out: { dia: string; data: Date; leitos: number }[] = [];
  for (let d = 1; d <= dias; d++) {
    const t = new Date(ano, mes, d, 12);
    const leitos = bs.filter((b) => {
      const a = parseDataHora(b.bloqueado);
      const z = parseDataHora(b.liberado);
      return a && z && a <= t && t < z;
    }).length;
    out.push({ dia: `${String(d).padStart(2, '0')}/${String(mes + 1).padStart(2, '0')}`, data: t, leitos });
  }
  const pico = max(out, (o) => o.leitos) ?? 0;
  return { serie: out, pico, diaPico: out.find((o) => o.leitos === pico)?.dia ?? '—', media: r1(mean(out, (o) => o.leitos) ?? 0) };
}

/** Serviços extras (além do motivo do bloqueio) agrupados por tipo. */
export function extrasPorTipo(bs: Bloqueio[]) {
  const norm = (t: string) => (t.startsWith('Ar-condicionado') ? 'Ar-condicionado' : t.startsWith('Pressão negativa') ? 'Pressão negativa' : t);
  const m = new Map<string, string[]>();
  bs.forEach((b) => b.demandas_extras.forEach((t) => m.set(norm(t), [...(m.get(norm(t)) ?? []), b.leito])));
  return [...m.entries()].map(([tipo, leitos]) => ({ tipo, n: leitos.length, leitos })).sort((a, b) => b.n - a.n || a.tipo.localeCompare(b.tipo));
}
