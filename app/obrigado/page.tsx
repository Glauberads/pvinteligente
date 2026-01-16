"use client";

import { useEffect, useMemo, useState } from "react";
import { buildEvent, dispatchEvent, getBasePayload } from "../../lib/tracking/client";

const STATUS_MESSAGES: Record<string, { title: string; description: string }> = {
  success: {
    title: "Pagamento aprovado!",
    description: "Recebemos seu pagamento e já iniciamos o onboarding."
  },
  pending: {
    title: "Pagamento pendente",
    description: "Seu pagamento está em análise. Você receberá atualizações em breve."
  },
  failure: {
    title: "Pagamento recusado",
    description: "Não conseguimos confirmar o pagamento. Tente novamente ou fale conosco."
  }
};

export default function ObrigadoPage() {
  const basePayload = useMemo(() => getBasePayload(), []);

  const [status, setStatus] = useState("success");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setStatus(params.get("status") || "success");
  }, []);

  const content = STATUS_MESSAGES[status] || STATUS_MESSAGES.success;

  useEffect(() => {
    const payload = buildEvent({
      event_name: "thankyou_view",
      ...basePayload,
      page_path: "/obrigado"
    });
    void dispatchEvent(payload);
  }, [basePayload]);

  return (
    <main className="flex min-h-screen items-center justify-center px-6">
      <div className="max-w-xl space-y-4 rounded-3xl border border-white/10 bg-white/5 p-10 text-center">
        <p className="text-sm text-white/60">Status do pedido</p>
        <h1 className="text-3xl font-semibold">{content.title}</h1>
        <p className="text-white/70">{content.description}</p>
        <a
          href="/venda"
          className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-6 py-3 font-semibold text-slate-900"
        >
          Voltar para a oferta
        </a>
      </div>
    </main>
  );
}
