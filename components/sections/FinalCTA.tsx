export default function FinalCTA({ waHref, onWhatsApp, onCheckout }: { waHref: string; onWhatsApp: () => void; onCheckout: () => void }) {
  return (
    <section id="final-cta" className="px-6 pb-20 pt-10">
      <div className="mx-auto max-w-5xl rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
        <h2 className="text-3xl font-semibold">Pronto para vender com dados reais?</h2>
        <p className="mt-3 text-white/70">
          Clique no WhatsApp ou finalize agora pelo Mercado Pago.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={waHref}
            onClick={onWhatsApp}
            className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-6 py-3 font-semibold text-slate-900"
          >
            Falar no WhatsApp
          </a>
          <button
            type="button"
            onClick={onCheckout}
            className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold text-white"
          >
            Pagar com Mercado Pago
          </button>
        </div>
      </div>
    </section>
  );
}
