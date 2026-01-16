import { getCookie, setCookie } from "./utils";

const SESSION_KEY = "pv_session_id";
const PAGE_VERSION_KEY = "pv_page_version";

export function getOrCreateSessionId() {
  const stored =
    typeof window !== "undefined"
      ? window.localStorage.getItem(SESSION_KEY) || getCookie(SESSION_KEY)
      : null;
  if (stored) {
    setCookie(SESSION_KEY, stored, 30);
    window.localStorage.setItem(SESSION_KEY, stored);
    return stored;
  }
  const id = crypto.randomUUID();
  setCookie(SESSION_KEY, id, 30);
  window.localStorage.setItem(SESSION_KEY, id);
  return id;
}

export function getPageVersion() {
  if (typeof window === "undefined") return "v1";
  const stored =
    window.localStorage.getItem(PAGE_VERSION_KEY) || getCookie(PAGE_VERSION_KEY) || "v1";
  window.localStorage.setItem(PAGE_VERSION_KEY, stored);
  setCookie(PAGE_VERSION_KEY, stored, 30);
  return stored;
}
