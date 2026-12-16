import type { Bloqueio } from '@/lib/types';
import type { Kpis } from '@/lib/metrics';
import { horas, pct } from '@/lib/format';

export function Insights({ k, dados }: { k: Kpis; dados: Bloqueio[] }) {
  const atrasadosUti = dados.filter((b) => b.area === 'UTI' && (b.horas_excedentes ?? 0) > 0).length;
  const top = k.top4.map((b) => b.leito.replace('Quarto ', '')).join(', ');
  const itens: { t: string; p: React.ReactNode; d: string }[] = [
    {
      t: 'A UTI é o gargalo',
      p: <>Com {k.utiN} dos {k.total} bloqueios, a UTI somou <b>{horas(k.utiHoras)} h</b>. Um box ficou parado em média <b>{horas(k.utiMediaH)} h</b>, contra <b>{horas(k.intMediaH)} h</b> na internação.</>,
      d: 'tratar a UTI como fila própria, com vistoria em até 4 h após o bloqueio e entrega antes do mapa cirúrgico do dia.',
    },
    {
      t: 'Prazo cumprido devolve leito',
      p: <>Só <b>{pct(k.pctPrazo)}</b> das entregas com prazo saíram no combinado. Os atrasos somam <b>{horas(k.horasExc)} h</b>, e <b>{atrasadosUti}</b> deles ficaram na UTI.</>,
      d: 'prazo firme só depois da vistoria, e toda revisão comunicada antes do vencimento.',
    },
    {
      t: 'Programados esperam dias para começar',
      p: <>Um bloqueio programado esperou em média <b>{horas(k.esperaProgH)} h</b> para acontecer; um corretivo urgente, <b>{horas(k.esperaCorrH)} h</b>.</>,
      d: 'agenda semanal de bloqueios eletivos acordada com o NIR, com cota de leitos e prioridade para Vigilância Sanitária e pressão negativa.',
    },
    {
      t: 'Quatro leitos concentram as horas',
      p: <>{top} somam <b>{pct(k.top4Pct)}</b> das horas indisponíveis.</>,
      d: 'dividir reformas longas em etapas menores, em especial na UTI.',
    },
    {
      t: 'O leito parado é aproveitado',
      p: <>Em <b>{k.aprovN} de {k.aprovBase}</b> bloqueios com serviço registrado, a manutenção resolveu <b>{k.extrasN}</b> demandas além do motivo do pedido, sem abrir novos bloqueios. Ar-condicionado e elétrica lideram.</>,
      d: 'manter a vistoria completa no bloqueio e listar as pendências do leito no pedido, para planejar o aproveitamento em vez de descobri-lo.',
    },
    {
      t: 'Serviço feito precisa de evidência',
      p: <>Só <b>{pct(k.regCompletoPct)}</b> das entregas trazem motivo e serviços descritos. As demais cobrem <b>{pct(k.regIncompletoPctH)}</b> das horas.</>,
      d: 'liberação só com checklist de serviços, causa tratada e foto, registrados no mesmo lugar.',
    },
    {
      t: 'O status do leito não tem fonte única',
      p: <>Houve <b>{horas(k.indevidoH)} h</b> de bloqueio sem demanda (708) e intervenções sem bloqueio com paciente a caminho.</>,
      d: 'um painel único de bloqueios, compartilhado por NIR, manutenção e higiene.',
    },
    {
      t: 'Peça crítica define o resultado',
      p: <>O UTI 2 Box 09 ficou <b>{horas(k.parcialH)} h</b> bloqueado e voltou sem a pressão negativa, porque a peça é feita sob medida.</>,
      d: 'bloqueio programado só com material confirmado, e compra antecipada das peças de pressão negativa e gases.',
    },
  ];
  return (
    <div className="section">
      <h2>Insights para decisão</h2>
      <div className="grid-ins">
        {itens.map((i, n) => (
          <div className="card ins" key={i.t} data-anim="ins">
            <h3><span className="num">{n + 1}</span>{i.t}</h3>
            <p>{i.p}</p>
            <div className="dec"><strong>Decisão:</strong> {i.d}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
