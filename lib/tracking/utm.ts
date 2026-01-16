import { getCookie, setCookie } from "./utils";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
export type UtmKeys = (typeof UTM_KEYS)[number];
export type UtmParams = Partial<Record<UtmKeys, string>>;

export function captureUtms() {
  if (typeof window === "undefined") return {} as UtmParams;
  const url = new URL(window.location.href);
  const utms: UtmParams = {};
  UTM_KEYS.forEach((key) => {
    const value = url.searchParams.get(key);
    if (value) {
      utms[key] = value;
      window.localStorage.setItem(key, value);
      setCookie(key, value, 30);
    }
  });
  return { ...getStoredUtms(), ...utms };
}

export function getStoredUtms(): UtmParams {
  if (typeof window === "undefined") return {};
  const utms: UtmParams = {};
  UTM_KEYS.forEach((key) => {
    const value = window.localStorage.getItem(key) || getCookie(key);
    if (value) {
      utms[key] = value;
    }
  });
  return utms;
}
