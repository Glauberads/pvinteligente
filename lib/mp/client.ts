import { MercadoPagoConfig } from "mercadopago";

export function getMpClient() {
  const accessToken = process.env.MP_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error("MP_ACCESS_TOKEN missing");
  }
  return new MercadoPagoConfig({ accessToken });
}
