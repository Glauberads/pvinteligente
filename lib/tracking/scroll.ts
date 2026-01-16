export type ScrollHandler = (percent: number) => void;

export function setupScrollTracking(handler: ScrollHandler) {
  const thresholds = [25, 50, 75, 90];
  const triggered = new Set<number>();

  const onScroll = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const percent = docHeight > 0 ? Math.round((scrollTop / docHeight) * 100) : 0;
    thresholds.forEach((threshold) => {
      if (!triggered.has(threshold) && percent >= threshold) {
        triggered.add(threshold);
        handler(threshold);
      }
    });
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  return () => window.removeEventListener("scroll", onScroll);
}
