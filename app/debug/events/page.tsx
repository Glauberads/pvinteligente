import { getRecentEvents, getRecentPayments, getRecentPreferences } from "../../../lib/storage";

export default async function DebugEventsPage({
  searchParams
}: {
  searchParams: { event_name?: string };
}) {
  if (process.env.NODE_ENV === "production") {
    return (
      <main className="min-h-screen px-6 py-20">
        <h1 className="text-2xl font-semibold">Debug indisponível em produção</h1>
      </main>
    );
  }

  const events = await getRecentEvents(100, searchParams.event_name);
  const preferences = await getRecentPreferences(20);
  const payments = await getRecentPayments(20);

  return (
    <main className="min-h-screen px-6 py-12">
      <div className="mx-auto max-w-6xl space-y-10">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold">Debug de Eventos</h1>
          <p className="text-white/60">Últimos eventos enviados para GA4/Meta.</p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Eventos</h2>
          <div className="overflow-x-auto rounded-2xl border border-white/10">
            <table className="min-w-full text-sm">
              <thead className="bg-white/5 text-left text-white/60">
                <tr>
                  <th className="px-4 py-3">Evento</th>
                  <th className="px-4 py-3">Sessão</th>
                  <th className="px-4 py-3">GA4</th>
                  <th className="px-4 py-3">Meta</th>
                  <th className="px-4 py-3">Erros</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.event_id} className="border-t border-white/5">
                    <td className="px-4 py-3 font-medium">{event.event_name}</td>
                    <td className="px-4 py-3 text-white/60">{event.session_id}</td>
                    <td className="px-4 py-3">{event.ga4_sent ? "✅" : "—"}</td>
                    <td className="px-4 py-3">{event.meta_sent ? "✅" : "—"}</td>
                    <td className="px-4 py-3 text-xs text-white/50">{event.errors || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Mercado Pago Preferences</h2>
            <div className="space-y-2">
              {preferences.map((pref) => (
                <div key={pref.preference_id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold">{pref.preference_id}</p>
                  <p className="text-xs text-white/60">Sessão: {pref.session_id}</p>
                  <p className="text-xs text-white/60">Status: {pref.status}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Mercado Pago Payments</h2>
            <div className="space-y-2">
              {payments.map((payment) => (
                <div key={payment.payment_id} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                  <p className="text-sm font-semibold">{payment.payment_id}</p>
                  <p className="text-xs text-white/60">Status: {payment.status}</p>
                  <p className="text-xs text-white/60">Valor: {payment.amount ?? "-"}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
