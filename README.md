# Disponibilidade de leitos · HMC e HUC

Painel de bloqueios de leitos para manutenção do Hospital São Marcelino Champagnat e do Hospital Universitário Cajuru, elaborado pela Veman engenharia e manutenção.

**Acesse:** https://allexandre-lima.github.io/disponibilidade-de-leitos/

## Estrutura

- `web/`: código da aplicação (Next.js, React, TypeScript, d3 e GSAP). Detalhes em [web/README.md](web/README.md).
- Raiz do repositório: versão estática publicada pelo GitHub Pages (gerada a partir de `web/`).

## Atualizar o site

```bash
cd web
npm install
npm run pages   # gera a versão estática e copia para a raiz do repositório
```

Depois, faça commit e push na `main`.
