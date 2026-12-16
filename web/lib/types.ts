export type Area = 'UTI' | 'Internação';
export type HospitalId = 'HMC' | 'HUC';

export interface Bloqueio {
  n: number;
  leito: string;
  area: Area;
  tipo: string;
  motivo: string;
  solicitado: string;
  bloqueado: string; // dd/mm/aaaa hh:mm
  liberado: string;
  horas_indisponivel: number;
  horas_em_novembro: number;
  horas_espera: number | null;
  prazo_dias_uteis: number | null;
  prazo_limite: string | null;
  horas_excedentes: number | null;
  no_prazo: 'Sim' | 'Não' | 'Sem prazo' | 'Não se aplica';
  servicos: string;
  status_entrega: string;
  registro: 'Completo' | 'Parcial' | 'Ausente' | 'Não se aplica';
  analise: string;
  demandas_extras: string[];
  aproveitamento: 'Sim' | 'Não' | 'Sem registro' | 'Não se aplica';
  hospital?: HospitalId;
}

export interface Gap {
  n: number;
  gap: string;
  ocorrencias: number;
  evidencia: string;
  impacto: string;
}

export interface Acao5W2H {
  oque: string;
  porque: string;
  onde: string;
  quem: string;
  quando: string;
  como: string;
  quanto: string;
}
