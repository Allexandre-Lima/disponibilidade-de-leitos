const nf1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf0 = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
export const horas = (v: number | null | undefined) => (v == null || Number.isNaN(v) ? '—' : nf1.format(v));
export const inteiro = (v: number) => nf0.format(v);
export const pct = (v: number) => (Number.isFinite(v) ? `${nf0.format(v * 100)}%` : '—');

/** "dd/mm/aaaa hh:mm" → Date (horário local). */
export function parseDataHora(s: string | null | undefined): Date | null {
  if (!s) return null;
  const m = s.match(/^(\d{2})\/(\d{2})\/(\d{4})(?: (\d{2}):(\d{2}))?$/);
  if (!m) return null;
  return new Date(+m[3], +m[2] - 1, +m[1], +(m[4] ?? 0), +(m[5] ?? 0));
}
