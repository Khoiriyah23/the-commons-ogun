"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/Magnetic";
import { openForm } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;
const SEATS = 8;
const YOUR_SEAT = 0; // top of the circle
const R = 410;

const SHOULDERS =
  "M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z";

const HEADLINE = ["Want", "to", "join", "the", "next", "one?"];

const seat: Variants = {
  hidden: { opacity: 0, y: 60, scale: 0.6 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1.3, delay: 0.15 + i * 0.07, ease: EASE },
  }),
};

/* Seven people seated. The eighth seat is yours: it fills when you reach for the button. */
function Ring({ taken }: { taken: boolean }) {
  return (
    <motion.svg
      viewBox="-500 -500 1000 1000"
      className="h-full w-full overflow-visible"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-10%" }}
      aria-hidden
    >
      <motion.circle
        r={R}
        fill="none"
        stroke="#2b1b17"
        strokeOpacity={0.14}
        strokeDasharray="2 12"
        variants={{ hidden: { pathLength: 0 }, show: { pathLength: 1, transition: { duration: 2, ease: EASE } } }}
      />
      {Array.from({ length: SEATS }, (_, i) => {
        const angle = (i * 360) / SEATS - 90;
        const rad = (angle * Math.PI) / 180;
        const x = Math.cos(rad) * R;
        const y = Math.sin(rad) * R;
        const yours = i === YOUR_SEAT;

        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${angle - 90}) scale(1.25)`}>
            {yours ? (
              <g>
                <motion.circle
                  r={48}
                  fill="none"
                  stroke="#c06a35"
                  strokeWidth={1.5}
                  animate={taken ? { opacity: 0.8, scale: 1.15 } : { opacity: [0.15, 0.6, 0.15], scale: 1 }}
                  transition={
                    taken
                      ? { duration: 0.5, ease: EASE }
                      : { duration: 2.6, repeat: Infinity, ease: "easeInOut" }
                  }
                />
                <motion.path
                  d={SHOULDERS}
                  stroke="#c06a35"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  animate={{ fill: taken ? "#c06a35" : "rgba(192,106,53,0)" }}
                  transition={{ duration: 0.5, ease: EASE }}
                />
                <motion.circle
                  cy={-16}
                  r={13}
                  stroke="#c06a35"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                  animate={{ fill: taken ? "#c06a35" : "rgba(192,106,53,0)" }}
                  transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
                />
              </g>
            ) : (
              <motion.g variants={seat} custom={i}>
                <path d={SHOULDERS} fill="#2b1b17" fillOpacity={0.85} />
                <circle cy={-16} r={13} fill="#2b1b17" fillOpacity={0.85} />
              </motion.g>
            )}
          </g>
        );
      })}
    </motion.svg>
  );
}

/* The same circle in miniature: seven seats taken, yours fills with the big one */
function SeatDots({ taken }: { taken: boolean }) {
  return (
    <svg viewBox="-12 -12 24 24" className="size-5 shrink-0" aria-hidden>
      {Array.from({ length: SEATS }, (_, i) => {
        const a = (((i * 360) / SEATS - 90) * Math.PI) / 180;
        const cx = Math.cos(a) * 9;
        const cy = Math.sin(a) * 9;
        return i === YOUR_SEAT ? (
          <motion.circle
            key={i}
            cx={cx}
            cy={cy}
            r={2.2}
            stroke="#c06a35"
            strokeWidth={1}
            animate={{ fill: taken ? "#c06a35" : "rgba(192,106,53,0)" }}
            transition={{ duration: 0.5, ease: EASE }}
          />
        ) : (
          <circle key={i} cx={cx} cy={cy} r={1.5} fill="currentColor" />
        );
      })}
    </svg>
  );
}

export default function ClosingSeat() {
  const [taken, setTaken] = useState(false);
  const reach = () => setTaken(true);
  const leave = () => setTaken(false);

  return (
    <section className="relative overflow-hidden bg-sand text-earth">
      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 py-24 text-center md:min-h-[min(100svh,980px)] md:justify-center md:px-12 md:py-32">
        {/* the circle: above the text on phones, around it on larger screens */}
        <div className="relative mb-12 size-56 md:size-80">
          <Ring taken={taken} />
        </div>

        <div className="relative max-w-2xl">
          <h2 className="font-serif text-5xl leading-[1.02] md:text-7xl">
            {HEADLINE.map((w, i) => (
              <span
                key={w}
                className="-mb-[0.12em] mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0"
              >
                <motion.span
                  className={`inline-block ${w === "one?" ? "pr-[0.04em] italic text-clay" : ""}`}
                  initial={{ y: "110%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{ duration: 1.1, delay: 0.2 + i * 0.07, ease: EASE }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h2>

          <Reveal delay={0.4}>
            <p className="mx-auto mt-8 max-w-md text-lg leading-relaxed text-earth/75">
              Tell us a little about yourself, what you are working on and what you hope to learn.
            </p>
          </Reveal>

          <Reveal delay={0.5}>
            <div
              className="mt-10"
              onMouseEnter={reach}
              onMouseLeave={leave}
              onFocus={reach}
              onBlur={leave}
            >
              <Magnetic>
                <button
                  type="button"
                  onClick={() => openForm("member")}
                  className="group relative overflow-hidden rounded-full bg-earth px-9 py-4 text-sm font-medium text-sand"
                >
                  <span className="absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0" />
                  <span className="relative flex items-center gap-2">
                    Request an Invitation
                    <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                  </span>
                </button>
              </Magnetic>
            </div>
            <p className="mt-8 flex flex-col items-center gap-2 text-[0.7rem] uppercase tracking-[0.2em] text-earth/60 sm:inline-flex sm:flex-row sm:gap-3 sm:rounded-full sm:border sm:border-earth/15 sm:px-5 sm:py-2.5">
              Invitations are free
              <SeatDots taken={taken} />
              Places are limited
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}