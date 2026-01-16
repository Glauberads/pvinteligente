export type SectionHandler = (section: string) => void;
export type SectionTimeHandler = (section: string, seconds: number) => void;

type SectionState = {
  id: string;
  visibleSince: number | null;
};

export function setupSectionTracking(
  sections: string[],
  onView: SectionHandler,
  onTimeSpent?: SectionTimeHandler
) {
  const states = new Map<string, SectionState>();
  sections.forEach((id) => states.set(id, { id, visibleSince: null }));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id;
        if (!states.has(id)) return;
        const state = states.get(id)!;
        if (entry.isIntersecting) {
          if (state.visibleSince === null) {
            state.visibleSince = Date.now();
            onView(id);
          }
        } else if (state.visibleSince) {
          const seconds = Math.round((Date.now() - state.visibleSince) / 1000);
          state.visibleSince = null;
          onTimeSpent?.(id, seconds);
        }
      });
    },
    { threshold: 0.45 }
  );

  sections.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      observer.observe(el);
    }
  });

  return () => observer.disconnect();
}
