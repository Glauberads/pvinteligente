"use client";

import { useEffect, useMemo, useRef } from "react";
import Hero from "../../components/sections/Hero";
import Problem from "../../components/sections/Problem";
import Consequence from "../../components/sections/Consequence";
import Solution from "../../components/sections/Solution";
import Proof from "../../components/sections/Proof";
import Offer from "../../components/sections/Offer";
import Faq from "../../components/sections/Faq";
import FinalCTA from "../../components/sections/FinalCTA";
import { buildEvent, dispatchEvent, getBasePayload } from "../../lib/tracking/client";
import { setupScrollTracking } from "../../lib/tracking/scroll";
import { setupSectionTracking } from "../../lib/tracking/sections";
import { updateScore } from "../../lib/tracking/scoring";

const PAGE_VERSION = process.env.NEXT_PUBLIC_PAGE_VERSION || "v1";
const WHATSAPP_NUMBER = "5522992157330";

const SECTION_EVENTS: Record<string, string> = {
  problem: "problem_view",
  consequence: "consequence_view",
  solution: "solution_view",
  proof: "proof_view",
  offer: "offer_view",
  faq: "faq_view",
  "final-cta": "final_cta_view"
};

export default function VendaPage() {
  const initialized = useRef(false);
  const basePayload = useMemo(() => getBasePayload(), []);

  const waMessage = `Quero saber mais. sid=${basePayload.session_id} pv=${PAGE_VERSION} src=${basePayload.utm_source || ""} camp=${
    basePayload.utm_campaign || ""
  }`;
  const waHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waMessage)}`;

  const sendEvent = (event_name: string, params: Record<string, unknown> = {}) => {
    const payload = buildEvent({
      event_name,
      page_version: PAGE_VERSION,
      ...basePayload,
      ...params
    });
    void dispatchEvent(payload);
  };

  const handleScore = (delta: number) => {
    const score = updateScore(delta);
    if (score.qualified) {
      sendEvent("high_intent_user", { score: score.score });
      sendEvent("qualified_lead", { score: score.score });
    }
    return score.score;
  };

  const handleWhatsAppClick = (section: string, isHero = false) => {
    if (isHero) {
      sendEvent("hero_cta_whatsapp_click", { section: "hero" });
    }
    sendEvent("whatsapp_click", { section });
    handleScore(30);
    sendEvent("lead_start", { section, score: handleScore(50) });
  };

  const handleCheckoutClick = async (section: string, isHero = false) => {
    if (isHero) {
      sendEvent("hero_cta_checkout_click", { section: "hero" });
    }
    sendEvent("checkout_click", { section });
    handleScore(30);
    sendEvent("lead_start", { section, score: handleScore(50) });

    const eventId = crypto.randomUUID();
    const response = await fetch("/api/mp/create-preference", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        session_id: basePayload.session_id,
        event_id: eventId,
        page_version: PAGE_VERSION,
        offer_id: "default",
        utm_source: basePayload.utm_source,
        utm_medium: basePayload.utm_medium,
        utm_campaign: basePayload.utm_campaign,
        utm_term: basePayload.utm_term,
        utm_content: basePayload.utm_content
      })
    });

    if (response.ok) {
      const data = await response.json();
      if (data.init_point) {
        sendEvent("purchase_initiated", {
          mp_preference_id: data.preference_id,
          currency: "BRL"
        });
        window.location.href = data.init_point;
      }
    }
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    sendEvent("page_view");

    const timeouts = [
      { delay: 5000, event: "time_on_page_5s" },
      { delay: 15000, event: "time_on_page_15s" },
      { delay: 45000, event: "time_on_page_45s" }
    ].map(({ delay, event }) =>
      window.setTimeout(() => {
        sendEvent(event, { time_on_page: delay / 1000 });
      }, delay)
    );

    const cleanupScroll = setupScrollTracking((threshold) => {
      if (threshold === 75) {
        sendEvent(`scroll_${threshold}`, { scroll_percent: threshold, score: handleScore(10) });
        return;
      }
      sendEvent(`scroll_${threshold}`, { scroll_percent: threshold });
    });

    const cleanupSections = setupSectionTracking(
      Object.keys(SECTION_EVENTS),
      (section) => {
        sendEvent(SECTION_EVENTS[section] || "section_view", { section });
      },
      (section, seconds) => {
        if (section === "proof" && seconds >= 8) {
          handleScore(15);
        }
      }
    );

    return () => {
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      cleanupScroll();
      cleanupSections();
    };
  }, []);

  return (
    <main className="min-h-screen">
      <Hero
        waHref={waHref}
        onWhatsApp={() => handleWhatsAppClick("hero", true)}
        onCheckout={() => handleCheckoutClick("hero", true)}
      />
      <Problem />
      <Consequence />
      <Solution />
      <Proof />
      <Offer />
      <Faq onOpen={(id) => sendEvent("faq_open", { section: "faq", question_id: id })} />
      <FinalCTA
        waHref={waHref}
        onWhatsApp={() => handleWhatsAppClick("final-cta")}
        onCheckout={() => handleCheckoutClick("final-cta")}
      />
    </main>
  );
}
