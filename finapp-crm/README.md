# FinApp & CRM

App de finanças pessoais + CRM para agências de tráfego pago, em português brasileiro.

## ✨ Recursos

### 💰 Módulo 01 — Finanças Pessoais
- **Dashboard** com saldo total, ritmo de gastos e orçamento mensal
- **Cartões** com sugestão inteligente do "melhor cartão para hoje" (maior prazo de pagamento)
- **Transações** com categorização rápida (alimentação, moradia, transporte, lazer, saúde, educação, outros)
- **Dívidas Fixas** com alerta dos próximos 7 dias e recorrência automática
- **Analytics** com gráficos de fluxo de caixa, distribuição por categoria e uso por cartão

### 🚀 Módulo 02 — CRM Agência de Tráfego
- **Clientes** com investimento em plataforma, monthly fee e ciclos de cobrança (semanal, quinzenal, mensal)
- Filtros por status e ordenação por pagamento, investimento ou fee
- **Tarefas** com prioridades (urgente, normal, baixa) vinculadas a clientes
- **Notas** estilo notepad com busca

### 🔒 Segurança e dados
- **PIN local** (não há servidor; tudo fica no seu dispositivo)
- **Backup JSON** exportável e importável a qualquer momento
- 100% **Dark Mode** nativo

## 🚀 Como rodar localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## ☁️ Deploy no Vercel

### Opção 1 — Via GitHub (recomendado)

1. Crie um repositório no GitHub e suba o código:
   ```bash
   git init
   git add .
   git commit -m "first commit"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPO.git
   git push -u origin main
   ```

2. Acesse [vercel.com/new](https://vercel.com/new) e importe o repositório.

3. O Vercel detecta o Next.js automaticamente — basta clicar em **Deploy**.

### Opção 2 — Via CLI

```bash
npm install -g vercel
vercel
```

Siga os prompts. Para deploy em produção:
```bash
vercel --prod
```

## 🛠️ Stack

- **Next.js 14** (App Router)
- **React 18** + **TypeScript**
- **Tailwind CSS**
- **Recharts** (gráficos)
- **Lucide React** (ícones)
- **LocalStorage** (persistência)

## 📂 Estrutura

```
finapp-crm/
├── app/
│   ├── layout.tsx       # Layout raiz + fontes
│   ├── page.tsx         # Roteador principal
│   └── globals.css      # Estilos globais
├── components/
│   ├── PinGate.tsx      # Tela de login com PIN
│   ├── Sidebar.tsx      # Navegação
│   └── views/           # Cada módulo do app
│       ├── DashboardView.tsx
│       ├── CartoesView.tsx
│       ├── TransacoesView.tsx
│       ├── DividasView.tsx
│       ├── AnalyticsView.tsx
│       ├── ClientesView.tsx
│       ├── TarefasView.tsx
│       ├── NotasView.tsx
│       └── ConfigView.tsx
└── lib/
    ├── storage.ts       # Hook useLocalStorage + helpers
    └── types.ts         # Tipos TypeScript
```

## ⚠️ Importante

Os dados são salvos no **localStorage** do navegador. Para não perder nada:
- Exporte backups periodicamente em **Configurações → Backup**
- Se trocar de dispositivo ou limpar o cache, importe o backup

## 📄 Licença

Privado / Uso pessoal.
