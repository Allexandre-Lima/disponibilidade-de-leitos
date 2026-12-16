'use client';
import { useMemo, useRef, useState, useLayoutEffect } from 'react';
import { BLOQUEIOS, EMPRESA, GAPS, HOSPITAIS, PERIODO, PLANO } from '@/lib/data';
import { calcularKpis, agrupar, simultaneos } from '@/lib/metrics';
import { horas, inteiro, pct } from '@/lib/format';
import type { HospitalId } from '@/lib/types';
import { gsap, useGSAP, MQ, prepararGsap } from '@/lib/motion';
import Logo from './Logo';
import { Gantt, HorasLeito, Legenda, Simultaneos, CORES } from './Charts';
import { Insights } from './Insights';
import { TabelaBloqueios, TabelaGrupos, TabelaGaps, TabelaPlano } from './Tabelas';

const ABAS = ['Visão executiva', 'Linha do tempo', 'Detalhamento', 'GAPS e plano de ação', 'Próximos passos'] as const;
type Aba = (typeof ABAS)[number];

export default function Painel() {
  const raiz = useRef<HTMLDivElement>(null);
  const [hosp, setHosp] = useState<HospitalId>('HMC');
  const [aba, setAba] = useState<Aba>('Visão executiva');
  const dados = useMemo(() => BLOQUEIOS.filter((b) => b.hospital === hosp), [hosp]);
  const k = useMemo(() => calcularKpis(dados), [dados]);
  const sim = useMemo(() => simultaneos(dados), [dados]);
  const hospital = HOSPITAIS.find((h) => h.id === hosp)!;
  const vazio = dados.length === 0;

  // Entrada única ao abrir o painel: título lidera, indicadores seguem em onda, insights só aparecem.
  useGSAP(
    () => {
      prepararGsap();
      const mm = gsap.matchMedia();
      mm.add(MQ.movimento, () => {
        const tl = gsap.timeline({ defaults: { ease: 'emilOut' } });
        tl.from('[data-anim="lead"]', { opacity: 0, y: 12, duration: 0.6 })
          .from('[data-anim="sub"]', { opacity: 0, y: 8, duration: 0.5 }, 0.08)
          .from('[data-anim="logos"]', { opacity: 0, duration: 0.4 }, 0)
          .from('[data-anim="tile"]', { opacity: 0, y: 10, duration: 0.5, stagger: { each: 0.05, ease: 'power2.in' } }, 0.14)
          .from('[data-anim="ins"]', { opacity: 0, duration: 0.4, stagger: 0.03 }, 0.3);
        // contagem dos números das tiles (só na primeira visita)
        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const fim = Number(el.dataset.count);
          const casas = Number(el.dataset.casas ?? 0);
          const o = { v: 0 };
          const nf = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
          tl.to(o, { v: fim, duration: 0.7, ease: 'emilOut', onUpdate: () => { el.textContent = nf.format(o.v); } }, 0.18);
        });
      });
      mm.add(MQ.reduzido, () => {
        gsap.from('[data-anim]', { opacity: 0, duration: 0.2 });
      });
    },
    { scope: raiz },
  );

  return (
    <div className="wrap" ref={raiz}>
      <header className="top">
        <div className="logos" data-anim="logos">
          <Logo src={HOSPITAIS[0].logo} sigla="HMC" nome={HOSPITAIS[0].nome} />
          <Logo src={HOSPITAIS[1].logo} sigla="HUC" nome={HOSPITAIS[1].nome} />
          <span className="sep" aria-hidden />
          <Logo src={EMPRESA.logo} sigla={EMPRESA.sigla} nome={EMPRESA.nome} />
        </div>
        <div className="controls">
          <div className="seg" role="group" aria-label="Hospital">
            {HOSPITAIS.map((h) => (
              <button key={h.id} aria-pressed={hosp === h.id} onClick={() => setHosp(h.id)}>{h.sigla}</button>
            ))}
          </div>
          <span className="periodo">{PERIODO.rotulo}</span>
          <button className="btn" onClick={() => window.print()}>Imprimir</button>
        </div>
      </header>

      <section>
        <p className="muted" data-anim="sub">Disponibilidade de leitos · Manutenção · {hospital.nome}</p>
        <h1 data-anim="lead">Bloqueios de leitos para manutenção em {PERIODO.rotulo.toLowerCase()}</h1>
        {!vazio && (
          <p className="lead" data-anim="sub">
            Os <b>{k.total}</b> bloqueios confirmados deixaram leitos indisponíveis por <b>{horas(k.horas)} h</b>. A UTI teve{' '}
            <b>{pct(k.utiPctN)}</b> dos bloqueios, mas <b>{pct(k.utiPctH)}</b> das horas e <b>{pct(k.utiPctExc)}</b> das horas além do prazo.
          </p>
        )}
      </section>

      <Abas aba={aba} setAba={setAba} />

      {vazio ? (
        <div className="card empty">
          <h2>Sem bloqueios registrados para o {hospital.sigla} em {PERIODO.rotulo.toLowerCase()}</h2>
          <p>Os indicadores aparecem aqui assim que os bloqueios do {hospital.nome} forem lançados na base.</p>
        </div>
      ) : (
        <>
          <div className="section" hidden={aba !== 'Visão executiva'}>
            <Tiles k={k} />
            <Insights k={k} dados={dados} />
            <div className="grid-2">
              <div className="card">
                <h2>Horas indisponíveis por área</h2>
                <p className="muted">UTI concentra as horas e os atrasos</p>
                <TabelaGrupos grupos={agrupar(dados, 'area')} rotulo="Área" />
              </div>
              <div className="card">
                <h2>Horas indisponíveis por tipo de bloqueio</h2>
                <p className="muted">Programados respondem pela maior parte do tempo parado</p>
                <TabelaGrupos grupos={agrupar(dados, 'tipo')} rotulo="Tipo" />
              </div>
            </div>
          </div>

          <div className="section" hidden={aba !== 'Linha do tempo'}>
            <div className="card">
              <h2>Linha do tempo dos bloqueios</h2>
              <p className="muted">Do bloqueio à liberação. Em vermelho, o tempo além do prazo limite. A linha tracejada marca o fim do mês.</p>
              <Legenda itens={[{ cor: CORES.base, rotulo: 'Dentro do prazo ou sem prazo' }, { cor: CORES.exc, rotulo: 'Além do prazo' }, { cor: CORES.muted, rotulo: 'Bloqueio indevido' }]} />
              {aba === 'Linha do tempo' && <Gantt dados={dados} />}
            </div>
            <div className="card">
              <h2>Leitos bloqueados por dia</h2>
              <p className="muted">Contagem ao meio-dia. Pico de {sim.pico} leitos em {sim.diaPico}; média de {horas(sim.media)} por dia.</p>
              {aba === 'Linha do tempo' && <Simultaneos serie={sim.serie} pico={sim.pico} />}
            </div>
          </div>

          <div className="section" hidden={aba !== 'Detalhamento'}>
            <div className="card">
              <h2>Horas indisponíveis por leito</h2>
              <p className="muted">Quatro leitos somam {pct(k.top4Pct)} das horas.</p>
              <Legenda itens={[{ cor: CORES.base, rotulo: 'Dentro do prazo ou sem prazo' }, { cor: CORES.exc, rotulo: 'Além do prazo' }, { cor: CORES.muted, rotulo: 'Bloqueio indevido' }]} />
              {aba === 'Detalhamento' && <HorasLeito dados={dados} />}
            </div>
            <div className="card">
              <h2>Todos os bloqueios</h2>
              <TabelaBloqueios dados={dados} />
            </div>
          </div>

          <div className="section" hidden={aba !== 'GAPS e plano de ação'}>
            <div className="card">
              <h2>GAPS encontrados</h2>
              <TabelaGaps gaps={GAPS} />
            </div>
            <div className="card">
              <h2>Plano de ação 5W2H</h2>
              <TabelaPlano plano={PLANO} />
            </div>
          </div>

          <div className="section" hidden={aba !== 'Próximos passos'}>
            <div className="card">
              <h2>Decisões pedidas à gestão</h2>
              <ol className="steps">
                <li><b>Fila própria para a UTI</b>, com vistoria em até 4 h após o bloqueio e prazo firme só depois dela.</li>
                <li><b>Agenda semanal de bloqueios eletivos</b> acordada com o NIR, com cota de leitos.</li>
                <li><b>Liberação com checklist e foto</b>, registrada no mesmo lugar que o bloqueio.</li>
                <li><b>Painel único de bloqueios</b> para NIR, manutenção e higiene, no lugar das listas no WhatsApp.</li>
                <li><b>Compra antecipada de peças críticas</b> de pressão negativa e gases medicinais.</li>
              </ol>
            </div>
            <div className="card">
              <h2>Critérios e premissas</h2>
              <ul className="steps">
                <li>Bloqueio: confirmação do NIR no grupo (&quot;bloqueado&quot;). Liberação: mensagem da manutenção liberando o leito.</li>
                <li>Prazo limite: prazo informado em dias úteis, contado a partir do bloqueio e vencendo às 18h do último dia. No 509 vale o prazo revisado para 06/11.</li>
                <li>506: bloqueio citado como &quot;08/10&quot;, considerado 08/11 às 08h. UTI 2 Box 09: fim na liberação para pacientes sem isolamento (04/12 16:50).</li>
                <li>Espera: do pedido de bloqueio no grupo até a confirmação.</li>
                <li>Fora do escopo: bloqueios iniciados em outubro (UTI 1 Box 19, 915 e 503).</li>
              </ul>
            </div>
          </div>
        </>
      )}

      <footer>
        Fonte: grupo &quot;Bloqueio Quartos HMC&quot; (NIR, manutenção e higiene). Horas em horas corridas. Elaborado por {EMPRESA.nome}.
      </footer>
    </div>
  );
}

function Abas({ aba, setAba }: { aba: Aba; setAba: (a: Aba) => void }) {
  const lista = useRef<HTMLDivElement>(null);
  const ink = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const ativo = lista.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]');
    if (ativo && ink.current) {
      ink.current.style.width = `${ativo.offsetWidth}px`;
      ink.current.style.transform = `translateX(${ativo.offsetLeft}px)`;
    }
  }, [aba]);
  const tecla = (e: React.KeyboardEvent) => {
    const i = ABAS.indexOf(aba);
    if (e.key === 'ArrowRight') setAba(ABAS[(i + 1) % ABAS.length]);
    if (e.key === 'ArrowLeft') setAba(ABAS[(i - 1 + ABAS.length) % ABAS.length]);
  };
  return (
    <div className="tabs" role="tablist" ref={lista} onKeyDown={tecla}>
      {ABAS.map((a) => (
        <button key={a} role="tab" aria-selected={a === aba} tabIndex={a === aba ? 0 : -1} onClick={() => setAba(a)}>{a}</button>
      ))}
      <span className="ink" ref={ink} aria-hidden />
    </div>
  );
}

function Tiles({ k }: { k: ReturnType<typeof calcularKpis> }) {
  const t = [
    { l: 'Horas indisponíveis', v: k.horas, casas: 1, s: 'h', d: `${k.total} bloqueios confirmados` },
    { l: 'Média por bloqueio', v: k.mediaH, casas: 1, s: 'h', d: `UTI ${horas(k.utiMediaH)} h · internação ${horas(k.intMediaH)} h` },
    { l: 'Entregas no prazo', v: k.pctPrazo * 100, casas: 0, s: '%', d: `${k.noPrazo} de ${k.comPrazo} com prazo informado` },
    { l: 'Horas além do prazo', v: k.horasExc, casas: 1, s: 'h', d: `${pct(k.utiPctExc)} delas na UTI`, alerta: true },
    { l: 'Horas da UTI', v: k.utiHoras, casas: 1, s: 'h', d: `${pct(k.utiPctH)} das horas com ${k.utiN} bloqueios` },
    { l: 'Registro completo', v: k.regCompletoPct * 100, casas: 0, s: '%', d: 'motivo e serviços descritos na entrega' },
  ];
  return (
    <div className="grid-tiles">
      {t.map((x) => (
        <div key={x.l} className={`card tile${x.alerta ? ' alert' : ''}`} data-anim="tile">
          <div className="l">{x.l}</div>
          <div className="v">
            <span data-count={x.v} data-casas={x.casas}>{x.casas ? horas(x.v) : inteiro(x.v)}</span>
            <small>{x.s}</small>
          </div>
          <div className="muted">{x.d}</div>
        </div>
      ))}
    </div>
  );
}
