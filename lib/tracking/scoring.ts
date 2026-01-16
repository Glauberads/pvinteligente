const SCORE_KEY = "pv_lead_score";
const QUALIFIED_KEY = "pv_qualified_sent";

export type ScoreEvent = {
  delta: number;
  score: number;
  qualified: boolean;
};

export function getScore() {
  if (typeof window === "undefined") return 0;
  const raw = window.localStorage.getItem(SCORE_KEY);
  return raw ? Number(raw) : 0;
}

export function updateScore(delta: number): ScoreEvent {
  if (typeof window === "undefined") {
    return { delta, score: 0, qualified: false };
  }
  const current = getScore();
  const next = current + delta;
  window.localStorage.setItem(SCORE_KEY, String(next));
  const qualified = next >= 60 && window.localStorage.getItem(QUALIFIED_KEY) !== "true";
  if (qualified) {
    window.localStorage.setItem(QUALIFIED_KEY, "true");
  }
  return { delta, score: next, qualified };
}

export function hasQualifiedLead() {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(QUALIFIED_KEY) === "true";
}
