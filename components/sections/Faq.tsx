"use client";

import { useState } from "react";

type Question = {
  id: string;
  question: string;
  answer: string;
  onOpen: (id: string) => void;
};

type FaqProps = {
  onOpen: (id: string) => void;
};

const QUESTIONS: Omit<Question, "onOpen">[] = [
  {
    id: "setup",
    question: "Quanto tempo leva para colocar no ar?",
    answer: "Em poucas horas com as variáveis preenchidas e o webhook configurado."
  },
  {
    id: "tracking",
    question: "O tracking funciona sem Pixel/GA4?",
    answer: "Sim. O tracking server-side continua capturando eventos mesmo sem pixels."
  },
  {
    id: "mercado-pago",
    question: "Posso trocar o preço e a oferta?",
    answer: "Sim. Basta ajustar as variáveis e o payload de criação da preferência."
  }
];

function QuestionItem({ id, question, answer, onOpen }: Question) {
  const [open, setOpen] = useState(false);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      onOpen(id);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5">
      <button
        type="button"
        onClick={toggle}
        className="flex w-full items-center justify-between gap-3 px-6 py-4 text-left"
      >
        <span className="font-semibold">{question}</span>
        <span className="text-white/60">{open ? "−" : "+"}</span>
      </button>
      {open ? <p className="px-6 pb-5 text-sm text-white/70">{answer}</p> : null}
    </div>
  );
}

export default function Faq({ onOpen }: FaqProps) {
  return (
    <section id="faq" className="px-6 py-16">
      <div className="mx-auto max-w-4xl space-y-6">
        <h2 className="text-3xl font-semibold">Perguntas frequentes</h2>
        <div className="space-y-4">
          {QUESTIONS.map((item) => (
            <QuestionItem key={item.id} {...item} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  );
}
