export default function Offer() {
  return (
    <section id="offer" className="px-6 py-16">
      <div className="mx-auto max-w-5xl rounded-3xl border border-emerald-400/40 bg-gradient-to-r from-emerald-400/10 via-white/5 to-white/5 p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-3xl font-semibold">Oferta pronta para escalar</h2>
            <p className="text-white/70">Página + tracking + checkout em um único pacote.</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-white/60">Hoje</p>
            <p className="text-4xl font-semibold text-emerald-300">R$ 497</p>
            <p className="text-sm text-white/50">ou 12x no cartão</p>
          </div>
        </div>
      </div>
    </section>
  );
}
