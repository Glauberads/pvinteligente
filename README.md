# Página de Vendas + Tracking Avançado

Este projeto entrega uma página de vendas completa em **/venda** com checkout Mercado Pago, tracking client + server (GA4 Measurement Protocol e Meta CAPI), deduplicação por `event_id`, logs e painel de debug.

## Estrutura principal

```
app/
  venda/page.tsx
  obrigado/page.tsx
  debug/events/page.tsx
  api/
    events/route.ts
    events/replay/route.ts
    mp/create-preference/route.ts
    mp/webhook/route.ts
components/
  sections/*
  TrackingPixels.tsx
lib/
  tracking/*
  tracking/server/*
  mp/*
  storage/*
prisma/schema.prisma
```

## Setup

1. Instale dependências:

```bash
npm install
```

2. Copie o `.env.example` e preencha:

```bash
cp .env.example .env
```

3. Rode as migrações (SQLite):

```bash
npm run prisma:migrate
```

4. Inicie o servidor:

```bash
npm run dev
```

## Variáveis de ambiente

- **GA4**: `GA4_MEASUREMENT_ID`, `GA4_API_SECRET`.
- **Meta CAPI**: `META_PIXEL_ID`, `META_ACCESS_TOKEN`.
- **Mercado Pago**: `MP_ACCESS_TOKEN`, `MP_WEBHOOK_SECRET`, `MP_*_URL`, `MP_UNIT_PRICE`, etc.
- **Públicas (pixel/gtag)**: `NEXT_PUBLIC_GA4_MEASUREMENT_ID`, `NEXT_PUBLIC_META_PIXEL_ID`.

## Mercado Pago

### Criar webhook
1. No painel do Mercado Pago, configure um webhook com URL:
   ```
   https://SEU_DOMINIO/api/mp/webhook?secret=SEU_SEGREDO
   ```
2. Defina o mesmo valor em `MP_WEBHOOK_SECRET`.

### Testes (Sandbox)
- Gere uma preferência via `/api/mp/create-preference` e finalize o pagamento no ambiente Sandbox.
- O webhook consulta detalhes do pagamento e dispara `purchase_completed` ao aprovar.

## Tracking

### Eventos
- Comportamento: `scroll_25`, `scroll_50`, `scroll_75`, `scroll_90`, `time_on_page_*`, `section_view`.
- Intenção: `checkout_click`, `whatsapp_click`, `lead_start`.
- Conversões: `purchase_completed` (server-side).

### GA4
Use o **DebugView** para validar eventos em tempo real. O `event_id` é enviado em todos os eventos.

### Meta CAPI
Use o **Test Events** no Business Manager para validar recebimento. Eventos são mapeados conforme:
- `page_view` → ViewContent
- `qualified_lead`/`high_intent_user` → Lead
- `whatsapp_click` → Contact
- `checkout_click`/`purchase_initiated` → InitiateCheckout
- `purchase_completed` → Purchase

## Debug

### Painel
Acesse `/debug/events` para ver eventos, preferências e pagamentos (apenas em dev).

### Replay
Reenvie um evento com:

```bash
curl -X POST http://localhost:3000/api/events/replay \
  -H "Content-Type: application/json" \
  -d '{"event_id":"UUID"}'
```

## Observações

- Eventos são deduplicados por `event_id`.
- Se o Prisma não estiver disponível, os eventos são salvos em JSONL (`/data`).
- Integradores externos são **fail-soft** (não bloqueiam a requisição).
