'use client';
import type { Bloqueio } from '@/lib/types';
import type { Kpis } from '@/lib/metrics';
import { horas, pct } from '@/lib/format';
import { useReveal } from './useReveal';

interface Extra { tipo: string; n: number; leitos: string[] }

/** Demandas resolvidas além do motivo do bloqueio, aproveitando o leito já parado. */
export function Aproveitamento({ k, dados, extras }: { k: Kpis; dados: Bloqueio[]; extras: Extra[] }) {
  const reveal = useReveal<HTMLDivElement>();
  const maxN = Math.max(...extras.map((e) => e.n), 1);
  const linhas = dados.filter((b) => b.aproveitamento !== 'Não se aplica');
  const semRegistro = dados.filter((b) => b.aproveitamento === 'Sem registro').map((b) => b.leito);
  return (
    <div className="card aprov">
      <h2>Aproveitamento dos bloqueios</h2>
      <p className="muted">
        Serviços feitos além do motivo do pedido, aproveitando o leito já bloqueado. {pct(k.aprovPct)} dos bloqueios com serviço registrado
        ({k.aprovN} de {k.aprovBase}, {horas(k.aprovHoras)} h) resolveram {k.extrasN} demandas extras sem precisar de um novo bloqueio.
      </p>
      <div className="aprov-grid">
        <div>
          <h3 className="sub">Demandas extras por tipo de serviço</h3>
          <div className="hbars" ref={reveal}>
            {extras.map((e) => (
              <div className="hbar" key={e.tipo} title={e.leitos.join(', ')}>
                <span className="hl">{e.tipo}</span>
                <span className="ht"><i data-bar style={{ width: `${(e.n / maxN) * 100}%` }} /></span>
                <span className="hv" data-val>{e.n}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="sub">Bloqueio a bloqueio</h3>
          <div className="tw">
            <table>
              <thead><tr><th>Leito</th><th>Motivo do bloqueio</th><th>Demandas extras resolvidas</th></tr></thead>
              <tbody>
                {linhas.map((b) => (
                  <tr key={b.n}>
                    <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{b.leito}</td>
                    <td style={{ minWidth: 180 }}>{b.motivo}</td>
                    <td>
                      {b.aproveitamento === 'Sim'
                        ? b.demandas_extras.map((t) => <span className="pill ok tag" key={t}>{t}</span>)
                        : <span className="mut">{b.aproveitamento === 'Não' ? 'Só o motivo do pedido' : 'Serviços não registrados'}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <p className="muted nota">
        Critério: serviço citado na mensagem de liberação que não fazia parte do motivo do pedido. {semRegistro.join(' e ')} não entram no cálculo por não terem os serviços registrados.
      </p>
    </div>
  );
}
