"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/Magnetic";
import { openForm } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;

const ITEMS = [
  {
    q: "Who can attend?",
    a: "The Commons is for young people in Oke Ogun who care about their communities and are trying to make them better. Each gathering has limited seats. Attendance is by invitation.",
  },
  {
    q: "Why is it invite only?",
    a: "We keep each gathering small enough for people to ask questions and have a real conversation with our guest.",
  },
  { q: "How often does The Commons meet?", a: "Every two months." },
  { q: "Does it cost anything?", a: "No. There is no fee to attend." },
  {
    q: "Where does it happen?",
    a: "In Oke Ogun. The venue may change from one gathering to the next. We send the location to confirmed guests before the event.",
  },
  {
    q: "Can I recommend someone?",
    a: "Yes. If you know a young person who should be in the room, tell us about them.",
  },
];

/* One dot per question, around a circle. The open one lights up. */
function QuestionRing({ open }: { open: number | null }) {
  const R = 42;
  return (
    <svg viewBox="-60 -60 120 120" className="size-28" aria-hidden>
      <circle r={R} fill="none" stroke="#f5f1e8" strokeOpacity={0.12} strokeDasharray="1 5" />
      {ITEMS.map((_, i) => {
        const a = ((i * 360) / ITEMS.length - 90) * (Math.PI / 180);
        const on = open === i;
        return (
          <motion.circle
            key={i}
            cx={Math.cos(a) * R}
            cy={Math.sin(a) * R}
            animate={{ r: on ? 7 : 3.5, fill: on ? "#c06a35" : "#f5f1e8", opacity: on ? 1 : 0.4 }}
            transition={{ duration: 0.6, ease: EASE }}
          />
        );
      })}
      <AnimatePresence mode="wait">
        <motion.text
          key={open ?? "none"}
          textAnchor="middle"
          dominantBaseline="central"
          className="font-serif"
          fontSize={22}
          fill="#f5f1e8"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35, ease: EASE }}
        >
          {open === null ? "·" : `0${open + 1}`}
        </motion.text>
      </AnimatePresence>
    </svg>
  );
}

export default function QuestionsCircle() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="questions" className="bg-earth text-sand">
      <div className="mx-auto grid max-w-7xl gap-14 px-6 pb-28 pt-8 md:px-12 md:pb-40 md:pt-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
        {/* Left: stays in view while you read */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <Reveal>
            <p className="eyebrow text-clay">A few things you might want to know</p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-serif text-5xl md:text-7xl">Questions</h2>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="mt-10 hidden lg:block">
              <QuestionRing open={open} />
            </div>
          </Reveal>
          <Reveal delay={0.25}>
            <div className="mt-10">
              <Magnetic>
                <button
                  type="button"
                  onClick={() => openForm("recommend")}
                  className="group relative overflow-hidden rounded-full border border-clay px-7 py-3.5 text-sm text-clay"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0" />
                  <span className="relative flex items-center gap-2 transition-colors duration-500 group-hover:text-sand">
                    Recommend someone
                    <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                  </span>
                </button>
              </Magnetic>
            </div>
          </Reveal>
        </div>

        {/* Right: the questions */}
        <div className="border-t border-sand/15">
          {ITEMS.map((it, i) => {
            const isOpen = open === i;
            return (
              <motion.div
                key={it.q}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-8%" }}
                transition={{ duration: 0.9, delay: i * 0.06, ease: EASE }}
                className="relative border-b border-sand/15"
              >
                {/* clay bar grows beside the open question */}
                <motion.span
                  className="absolute -left-px top-0 w-0.5 origin-top bg-clay"
                  initial={false}
                  animate={{ scaleY: isOpen ? 1 : 0 }}
                  style={{ height: "100%" }}
                  transition={{ duration: 0.6, ease: EASE }}
                />

                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`q-${i}`}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group flex w-full items-center gap-6 py-7 pl-4 text-left md:gap-8 md:pl-6"
                >
                  <span
                    className={`w-8 shrink-0 font-serif text-lg italic transition-colors duration-500 ${isOpen ? "text-clay" : "text-sand/35 group-hover:text-sand/60"}`}
                  >
                    0{i + 1}
                  </span>
                  <span className="flex-1 font-serif text-2xl leading-tight transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1 md:text-3xl">
                    {it.q}
                  </span>
                  <span
                    className={`relative grid size-10 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${isOpen ? "border-clay bg-clay" : "border-sand/20 group-hover:border-clay"}`}
                  >
                    <span className="absolute h-px w-3.5 bg-current" />
                    <motion.span
                      className="absolute h-3.5 w-px bg-current"
                      animate={{ scaleY: isOpen ? 0 : 1 }}
                      transition={{ duration: 0.4, ease: EASE }}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`q-${i}`}
                      key="answer"
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.55, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.5, delay: 0.1, ease: EASE }}
                        className="max-w-2xl pb-8 pl-[4.5rem] text-lg leading-relaxed text-sand/70 md:pl-[5.5rem]"
                      >
                        {it.a}
                      </motion.p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}