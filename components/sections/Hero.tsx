import type { ReactNode } from "react";

type HeroProps = {
  onWhatsApp: () => void;
  onCheckout: () => void;
  waHref: string;
};

export default function Hero({ onWhatsApp, onCheckout, waHref }: HeroProps) {
  return (
    <section id="hero" className="px-6 pt-20 pb-16">
      <div className="mx-auto max-w-6xl grid gap-10 lg:grid-cols-[1.1fr,0.9fr]">
        <div className="space-y-6">
          <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-sm text-white/70">
            Oferta exclusiva por tempo limitado
          </p>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Transforme suas vendas com um funil pronto para WhatsApp e checkout automatizado.
          </h1>
          <p className="text-lg text-white/70">
            Uma landing page completa com tracking avançado, integrações GA4 + Meta CAPI e
            Mercado Pago para você vender com previsibilidade.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={waHref}
              onClick={onWhatsApp}
              className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-6 py-3 font-semibold text-slate-900 shadow-lg shadow-emerald-400/30 transition hover:bg-emerald-300"
            >
              Falar no WhatsApp
            </a>
            <button
              type="button"
              onClick={onCheckout}
              className="inline-flex items-center justify-center rounded-full border border-white/30 px-6 py-3 font-semibold text-white transition hover:border-white"
            >
              Pagar com Mercado Pago
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm text-white/60 sm:grid-cols-4">
            {["Checkout rápido", "Pix, cartão e boleto", "Tracking completo", "Sem código extra"].map(
              (item) => (
                <div key={item} className="rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  {item}
                </div>
              )
            )}
          </div>
        </div>
        <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-white/10 to-white/5 p-8 shadow-xl">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Painel de performance ao vivo</h2>
            <p className="text-white/70">
              Acompanhe conversões, eventos e status de pagamento em tempo real, com deduplicação
              automática.
            </p>
            <ul className="space-y-3 text-sm text-white/70">
              <li>• Pixel, GA4 e CAPI sincronizados</li>
              <li>• Eventos de scroll, intenção e conversão</li>
              <li>• Webhook Mercado Pago validado</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
