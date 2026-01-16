export default function Solution() {
  return (
    <section id="solution" className="px-6 py-16">
      <div className="mx-auto max-w-5xl grid gap-8 md:grid-cols-2">
        <div className="space-y-4">
          <h2 className="text-3xl font-semibold">A solução completa para vender mais</h2>
          <p className="text-white/70">
            Uma página de vendas pronta, com eventos client + server, lead scoring e checkout
            Mercado Pago. Tudo com validação e logs para você ter confiança nos dados.
          </p>
        </div>
        <div className="space-y-4 text-sm text-white/70">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="font-semibold text-white">✅ Tracking avançado</p>
            <p>Eventos de comportamento, intenção e conversão com deduplicação.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
            <p className="font-semibold text-white">✅ Checkout automatizado</p>
            <p>Mercado Pago com webhooks idempotentes e preferências.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
