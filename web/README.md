# Painel de disponibilidade de leitos

Painel de bloqueios de leitos para manutenção do Hospital São Marcelino Champagnat (HMC) e do Hospital Universitário Cajuru (HUC), elaborado pela Veman engenharia e manutenção.

Base atual: 16 bloqueios confirmados em novembro/2026 no grupo de bloqueios compartilhado pelos NIR do HMC e do HUC (1.681,2 h indisponíveis).

## Telas

- **Visão executiva**: indicadores em horas, aproveitamento dos bloqueios (demandas extras resolvidas com o leito parado), oito insights com a decisão recomendada, horas por área e por tipo.
- **Linha do tempo**: bloqueio a bloqueio (tempo além do prazo em vermelho) e leitos bloqueados por dia.
- **Detalhamento**: horas por leito e tabela completa com busca e filtro de área.
- **GAPS e plano de ação**: 10 GAPS e o plano 5W2H.
- **Próximos passos**: decisões pedidas à gestão e critérios de cálculo.

## Stack

Next.js 15 (exportação estática), React 19, TypeScript, d3 (escalas) e GSAP com `@gsap/react`.

Movimento segue os princípios de Emil Kowalski: curvas `cubic-bezier(0.23, 1, 0.32, 1)` via CustomEase, uma única entrada coreografada (título, indicadores em onda, insights), gráficos revelados só na primeira exibição, sem animação na troca de abas, `:active` com `scale(0.97)`, hover só em dispositivos com mouse e, com movimento reduzido, apenas opacidade.

## Rodar

```bash
cd web
npm install
npm run dev      # http://localhost:3000
npm run build    # gera a versão estática em web/out
```

Para publicar em subpasta (ex.: GitHub Pages), defina `NEXT_PUBLIC_BASE_PATH=/disponibilidade-de-leitos` antes do build.

## Dados

- `data/bloqueios-2026-11.json`: um registro por bloqueio (horários, prazo, horas, serviços, status e análise).
- `data/gaps-2026-11.json` e `data/plano-5w2h.json`.
- Regra de prazo: dias úteis a partir do bloqueio, vencendo às 18h do último dia. Horas em horas corridas.

Logos em `public/logos/` (SVG, com variação para tema escuro).
