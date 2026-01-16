export function setCookie(name: string, value: string, days = 30) {
  const expires = new Date(Date.now() + days * 86400000).toUTCString();
  document.cookie = `${name}=${value}; expires=${expires}; path=/; SameSite=Lax`;
}

export function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  return (
    document.cookie
      .split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith(`${name}=`))
      ?.split("=")[1] || null
  );
}

export function getDeviceType() {
  if (typeof navigator === "undefined") return "desktop" as const;
  return /Mobi|Android/i.test(navigator.userAgent) ? "mobile" : "desktop";
}
