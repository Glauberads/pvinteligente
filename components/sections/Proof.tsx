export default function Proof() {
  return (
    <section id="proof" className="px-6 py-16">
      <div className="mx-auto max-w-5xl space-y-8">
        <h2 className="text-3xl font-semibold">Prova social que gera confiança</h2>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              name: "Renata L.",
              quote: "Triplicamos o ROI porque agora vemos cada etapa do funil."
            },
            {
              name: "Carlos M.",
              quote: "O painel de debug salvou nosso time de mídia em 2 dias."
            },
            {
              name: "Studio Wave",
              quote: "Checkout Mercado Pago pronto, integrações estáveis e rápidas."
            }
          ].map((item) => (
            <div key={item.name} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-white/70">“{item.quote}”</p>
              <p className="mt-4 text-sm font-semibold">{item.name}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
