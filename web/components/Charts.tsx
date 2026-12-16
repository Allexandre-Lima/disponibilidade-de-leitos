'use client';
import { scaleBand, scaleLinear, scaleTime } from 'd3-scale';
import { timeDay } from 'd3-time';
import { timeFormat } from 'd3-time-format';
import { max } from 'd3-array';
import type { Bloqueio } from '@/lib/types';
import { horas, parseDataHora } from '@/lib/format';
import { useTooltip } from './Tooltip';
import { useReveal } from './useReveal';
import { useWidth } from './useWidth';

const fmtDia = timeFormat('%d/%m');
const COR = { base: 'var(--accent)', exc: 'var(--critical)', muted: 'var(--muted-mark)', grid: 'var(--grid)' };

/** Barra com pontas de dados arredondadas (4px) só na extremidade livre. */
function barraH(x: number, y: number, w: number, h: number, rDir: number) {
  const r = Math.min(rDir, w, h / 2);
  if (w <= 0) return '';
  return `M${x},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h - r}Q${x + w},${y + h} ${x + w - r},${y + h}H${x}Z`;
}
function barraV(x: number, y: number, w: number, h: number, r0: number) {
  const r = Math.min(r0, h, w / 2);
  if (h <= 0) return '';
  return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`;
}

/* ---------- Linha do tempo (Gantt) ---------- */
export function Gantt({ dados }: { dados: Bloqueio[] }) {
  const tip = useTooltip();
  const w = useWidth(tip.ref);
  const reveal = useReveal<SVGSVGElement>();
  const linhas = [...dados].sort((a, b) => +parseDataHora(a.bloqueado)! - +parseDataHora(b.bloqueado)!);
  const ini = new Date(2026, 10, 1);
  const fimDados = max(linhas, (b) => parseDataHora(b.liberado)) ?? new Date(2026, 11, 1);
  const fim = timeDay.ceil(new Date(Math.max(+fimDados, +new Date(2026, 11, 1))));
  const m = { l: 128, r: 16, t: 26, b: 8 };
  const rowH = 26;
  const h = m.t + linhas.length * rowH + m.b;
  const x = scaleTime().domain([ini, fim]).range([m.l, w - m.r]);
  const y = scaleBand<number>().domain(linhas.map((b) => b.n)).range([m.t, h - m.b]).paddingInner(0.3);
  const ticks = x.ticks(timeDay.every(w < 700 ? 7 : 3)!);
  return (
    <div className="chart" ref={tip.ref}>
      <svg ref={reveal} width={w} height={h} role="img" aria-label="Linha do tempo dos bloqueios de novembro">
        {ticks.map((t) => (
          <g key={+t}>
            <line x1={x(t)} x2={x(t)} y1={m.t - 6} y2={h - m.b} stroke={COR.grid} />
            <text x={x(t)} y={m.t - 12} textAnchor="middle">{fmtDia(t)}</text>
          </g>
        ))}
        <line x1={x(new Date(2026, 11, 1))} x2={x(new Date(2026, 11, 1))} y1={m.t - 6} y2={h - m.b} stroke="var(--fg-3)" strokeDasharray="3 3" />
        {linhas.map((b) => {
          const a = parseDataHora(b.bloqueado)!;
          const z = parseDataHora(b.liberado)!;
          const p = parseDataHora(b.prazo_limite);
          const exc = (b.horas_excedentes ?? 0) > 0 && p ? p : null;
          const yy = y(b.n)!;
          const bh = y.bandwidth();
          const corte = exc ? x(exc) : x(z);
          const indevido = b.status_entrega === 'Bloqueio indevido';
          const linhasTip = [
            `${b.area} · ${b.tipo}`,
            `Bloqueio: ${b.bloqueado}`,
            `Liberação: ${b.liberado}`,
            `${horas(b.horas_indisponivel)} h indisponível`,
            b.prazo_limite ? `Prazo: ${b.prazo_limite}` : 'Sem prazo informado',
            ...(exc ? [`${horas(b.horas_excedentes)} h além do prazo`] : []),
            b.status_entrega,
          ];
          const on = (e: React.PointerEvent | React.FocusEvent) => tip.mostrar(e, b.leito, linhasTip);
          return (
            <g key={b.n} tabIndex={0} onPointerMove={on} onPointerLeave={tip.esconder} onFocus={on} onBlur={tip.esconder} style={{ outline: 'none' }}>
              <rect x={0} y={yy - 4} width={w} height={bh + 8} fill="transparent" />
              <text x={m.l - 10} y={yy + bh / 2 + 4} textAnchor="end" className="lbl">{b.leito}</text>
              <g data-bar>
                <path d={barraH(x(a), yy, corte - x(a) - (exc ? 1 : 0), bh, exc ? 0 : 4)} fill={indevido ? COR.muted : COR.base} />
                {exc && <path d={barraH(corte + 1, yy, x(z) - corte - 1, bh, 4)} fill={COR.exc} />}
              </g>
            </g>
          );
        })}
      </svg>
      {tip.el}
    </div>
  );
}

/* ---------- Leitos bloqueados por dia ---------- */
export function Simultaneos({ serie, pico }: { serie: { dia: string; data: Date; leitos: number }[]; pico: number }) {
  const tip = useTooltip();
  const w = useWidth(tip.ref);
  const reveal = useReveal<SVGSVGElement>();
  const h = 220;
  const m = { l: 32, r: 8, t: 16, b: 26 };
  const x = scaleBand<string>().domain(serie.map((s) => s.dia)).range([m.l, w - m.r]).paddingInner(0.12);
  const y = scaleLinear().domain([0, Math.max(pico, 1)]).nice().range([h - m.b, m.t]);
  return (
    <div className="chart" ref={tip.ref}>
      <svg ref={reveal} width={w} height={h} role="img" aria-label="Leitos bloqueados por dia ao meio-dia">
        {y.ticks(Math.min(5, Math.max(pico, 1))).map((t) => (
          <g key={t}>
            <line x1={m.l} x2={w - m.r} y1={y(t)} y2={y(t)} stroke={COR.grid} />
            <text x={m.l - 8} y={y(t) + 4} textAnchor="end">{t}</text>
          </g>
        ))}
        {serie.map((s, i) => {
          const on = (e: React.PointerEvent | React.FocusEvent) =>
            tip.mostrar(e, s.dia, [`${s.leitos} ${s.leitos === 1 ? 'leito bloqueado' : 'leitos bloqueados'} ao meio-dia`]);
          return (
            <g key={s.dia} tabIndex={0} onPointerMove={on} onPointerLeave={tip.esconder} onFocus={on} onBlur={tip.esconder} style={{ outline: 'none' }}>
              <rect x={x(s.dia)! - 1} y={m.t} width={x.bandwidth() + 2} height={h - m.b - m.t} fill="transparent" />
              <path data-col d={barraV(x(s.dia)!, y(s.leitos), x.bandwidth(), y(0) - y(s.leitos), 4)} fill={s.leitos === pico ? COR.base : 'var(--accent)'} opacity={s.leitos === pico ? 1 : 0.55} />
              {(i % (w < 700 ? 5 : 2) === 0) && (
                <text x={x(s.dia)! + x.bandwidth() / 2} y={h - 8} textAnchor="middle">{s.dia.slice(0, 2)}</text>
              )}
            </g>
          );
        })}
      </svg>
      {tip.el}
    </div>
  );
}

/* ---------- Horas indisponíveis por leito ---------- */
export function HorasLeito({ dados }: { dados: Bloqueio[] }) {
  const tip = useTooltip();
  const w = useWidth(tip.ref);
  const reveal = useReveal<SVGSVGElement>();
  const linhas = [...dados].sort((a, b) => b.horas_indisponivel - a.horas_indisponivel);
  const m = { l: 128, r: 56, t: 4, b: 4 };
  const rowH = 26;
  const h = m.t + linhas.length * rowH + m.b;
  const x = scaleLinear().domain([0, max(linhas, (b) => b.horas_indisponivel) ?? 1]).range([m.l, w - m.r]);
  const y = scaleBand<number>().domain(linhas.map((b) => b.n)).range([m.t, h - m.b]).paddingInner(0.3);
  return (
    <div className="chart" ref={tip.ref}>
      <svg ref={reveal} width={w} height={h} role="img" aria-label="Horas indisponíveis por leito">
        {linhas.map((b) => {
          const ex = b.horas_excedentes ?? 0;
          const dentro = b.horas_indisponivel - ex;
          const yy = y(b.n)!;
          const bh = y.bandwidth();
          const indevido = b.status_entrega === 'Bloqueio indevido';
          const on = (e: React.PointerEvent | React.FocusEvent) =>
            tip.mostrar(e, b.leito, [
              `${horas(b.horas_indisponivel)} h indisponível`,
              ex > 0 ? `${horas(dentro)} h no prazo + ${horas(ex)} h além do prazo` : b.prazo_limite ? 'Entregue no prazo' : 'Sem prazo informado',
              b.status_entrega,
            ]);
          return (
            <g key={b.n} tabIndex={0} onPointerMove={on} onPointerLeave={tip.esconder} onFocus={on} onBlur={tip.esconder} style={{ outline: 'none' }}>
              <rect x={0} y={yy - 4} width={w} height={bh + 8} fill="transparent" />
              <text x={m.l - 10} y={yy + bh / 2 + 4} textAnchor="end" className="lbl">{b.leito}</text>
              <g data-bar>
                <path d={barraH(m.l, yy, x(dentro) - m.l - (ex > 0 ? 1 : 0), bh, ex > 0 ? 0 : 4)} fill={indevido ? COR.muted : COR.base} />
                {ex > 0 && <path d={barraH(x(dentro) + 1, yy, x(b.horas_indisponivel) - x(dentro) - 1, bh, 4)} fill={COR.exc} />}
              </g>
              <text data-val x={x(b.horas_indisponivel) + 6} y={yy + bh / 2 + 4} className="val">{horas(b.horas_indisponivel)}</text>
            </g>
          );
        })}
      </svg>
      {tip.el}
    </div>
  );
}

export function Legenda({ itens }: { itens: { cor: string; rotulo: string }[] }) {
  return (
    <div className="legend">
      {itens.map((i) => (
        <span key={i.rotulo}><i style={{ background: i.cor }} />{i.rotulo}</span>
      ))}
    </div>
  );
}
export const CORES = COR;
