# SAP Hub Operacional

Dashboard operacional corporativo com Agenda, Hub de Sistemas, Analytics e Notificações.

## Funcionalidades

- Dashboard com agenda do dia, indicadores, atalhos rápidos e observações
- Agenda Inteligente com visualizações por dia, semana e mês
- Hub de Sistemas com busca, categorias e favoritos
- Analytics com gráficos (Recharts)
- Notificações com filtros e marcação de leitura
- Modo escuro/claro
- Dados persistidos no localStorage

## Como usar localmente

```bash
npm install
npm run dev
```

## Como publicar no GitHub Pages

### Automático (recomendado):
1. Faça push deste projeto para um repositório GitHub
2. Vá em Settings → Pages → Source → GitHub Actions
3. O deploy acontece automaticamente em cada push para `main`

### Manual:
```bash
npm install
npm run build
# A pasta `dist` contém os arquivos prontos para hospedar
```

## Stack

- React 19 + TypeScript
- Vite 6
- Tailwind CSS v4
- Recharts (gráficos)
- Wouter (roteamento)
- shadcn/ui (componentes)
- Framer Motion (animações)
