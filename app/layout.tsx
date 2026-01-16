import "./globals.css";
import type { Metadata } from "next";
import TrackingPixels from "../components/TrackingPixels";

export const metadata: Metadata = {
  title: "Página de Vendas",
  description: "Oferta com checkout Mercado Pago e tracking avançado"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-950 text-white">
        {children}
        <TrackingPixels />
      </body>
    </html>
  );
}
