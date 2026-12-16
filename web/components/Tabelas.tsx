'use client';
import { useMemo, useState } from 'react';
import type { Acao5W2H, Bloqueio, Gap } from '@/lib/types';
import type { Grupo } from '@/lib/metrics';
import { horas, pct } from '@/lib/format';

const classeStatus = (s: string) => (s === 'Concluído' ? 'ok' : s.startsWith('Parcial') ? 'warn' : 'mut');
const classePrazo = (s: string) => (s === 'Sim' ? 'ok' : s === 'Não' ? 'bad' : 'mut');
const rotuloPrazo = (s: string) => (s === 'Sim' ? 'No prazo' : s === 'Não' ? 'Fora do prazo' : s);

export function TabelaGrupos({ grupos, rotulo }: { grupos: Grupo[]; rotulo: string }) {
  return (
    <div className="tw" style={{ marginTop: 12 }}>
      <table>
        <thead>
          <tr><th>{rotulo}</th><th className="num">Bloqueios</th><th className="num">Horas</th><th className="num">% das horas</th><th className="num">Além do prazo (h)</th></tr>
        </thead>
        <tbody>
          {grupos.map((g) => (
            <tr key={g.grupo}>
              <td>{g.grupo}</td><td className="num">{g.bloqueios}</td><td className="num">{horas(g.horas)}</td><td className="num">{pct(g.pctHoras)}</td><td className="num">{horas(g.horasExc)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TabelaBloqueios({ dados }: { dados: Bloqueio[] }) {
  const [q, setQ] = useState('');
  const [area, setArea] = useState<'Todas' | 'UTI' | 'Internação'>('Todas');
  const linhas = useMemo(() => {
    const t = q.trim().toLowerCase();
    return dados.filter((b) => (area === 'Todas' || b.area === area) && (!t || `${b.leito} ${b.motivo} ${b.servicos} ${b.tipo}`.toLowerCase().includes(t)));
  }, [dados, q, area]);
  return (
    <>
      <div className="toolbar" style={{ marginTop: 12 }}>
        <input className="search" type="search" placeholder="Buscar leito, motivo ou serviço" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar" />
        <div className="seg" role="group" aria-label="Área">
          {(['Todas', 'UTI', 'Internação'] as const).map((a) => (
            <button key={a} aria-pressed={area === a} onClick={() => setArea(a)}>{a}</button>
          ))}
        </div>
      </div>
      <div className="tw">
        <table>
          <thead>
            <tr>
              <th className="num">#</th><th>Leito</th><th>Área</th><th>Tipo</th><th>Motivo</th><th>Bloqueio</th><th>Liberação</th>
              <th className="num">Horas</th><th>Prazo limite</th><th className="num">Além do prazo (h)</th><th>Prazo</th><th>Serviços</th><th>Demandas extras</th><th>Entrega</th><th>Registro</th><th>Análise</th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((b) => (
              <tr key={b.n}>
                <td className="num">{b.n}</td>
                <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{b.leito}</td>
                <td>{b.area}</td>
                <td>{b.tipo}</td>
                <td style={{ minWidth: 220 }}>{b.motivo}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{b.bloqueado}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{b.liberado}</td>
                <td className="num">{horas(b.horas_indisponivel)}</td>
                <td style={{ whiteSpace: 'nowrap' }}>{b.prazo_limite ?? '—'}</td>
                <td className="num">{b.horas_excedentes ? horas(b.horas_excedentes) : '—'}</td>
                <td><span className={`pill ${classePrazo(b.no_prazo)}`}>{rotuloPrazo(b.no_prazo)}</span></td>
                <td style={{ minWidth: 200 }}>{b.servicos}</td>
                <td style={{ minWidth: 180 }}>{b.demandas_extras.length ? b.demandas_extras.join('; ') : b.aproveitamento === 'Não' ? 'Nenhuma' : '—'}</td>
                <td><span className={`pill ${classeStatus(b.status_entrega)}`}>{b.status_entrega}</span></td>
                <td>{b.registro}</td>
                <td style={{ minWidth: 280 }}>{b.analise}</td>
              </tr>
            ))}
            {linhas.length === 0 && (
              <tr><td colSpan={16} className="empty">Nenhum bloqueio encontrado com esse filtro.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function TabelaGaps({ gaps }: { gaps: Gap[] }) {
  return (
    <div className="tw" style={{ marginTop: 12 }}>
      <table>
        <thead><tr><th className="num">#</th><th>GAP</th><th className="num">Ocorrências</th><th>Evidência</th><th>Impacto</th></tr></thead>
        <tbody>
          {gaps.map((g) => (
            <tr key={g.n}>
              <td className="num">{g.n}</td><td style={{ fontWeight: 600, minWidth: 180 }}>{g.gap}</td><td className="num">{g.ocorrencias}</td>
              <td style={{ minWidth: 300 }}>{g.evidencia}</td><td style={{ minWidth: 240 }}>{g.impacto}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function TabelaPlano({ plano }: { plano: Acao5W2H[] }) {
  return (
    <div className="tw" style={{ marginTop: 12 }}>
      <table>
        <thead><tr><th>O quê</th><th>Por quê</th><th>Onde</th><th>Quem</th><th>Quando</th><th>Como</th><th>Quanto</th></tr></thead>
        <tbody>
          {plano.map((a) => (
            <tr key={a.oque}>
              <td style={{ fontWeight: 600, minWidth: 170 }}>{a.oque}</td><td style={{ minWidth: 200 }}>{a.porque}</td><td style={{ minWidth: 140 }}>{a.onde}</td>
              <td style={{ minWidth: 140 }}>{a.quem}</td><td style={{ whiteSpace: 'nowrap' }}>{a.quando}</td><td style={{ minWidth: 260 }}>{a.como}</td><td style={{ minWidth: 140 }}>{a.quanto}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
