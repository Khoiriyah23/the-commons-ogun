"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import Reveal from "@/components/Reveal";

const EASE = [0.22, 1, 0.36, 1] as const;

const HEADLINE = ["Experience", "is", "worth", "passing", "on."];
const ACCENT_FROM = 3; // "passing on." in clay italic

const BEATS = [
  "Hear what worked.",
  "Learn from what did not.",
  "Find out what leadership looks like when the decisions are yours to make.",
];
// Scroll windows (0–1 of the track) for each beat; the closing line follows
const WINDOWS: [number, number][] = [
  [0, 0.27],
  [0.27, 0.54],
  [0.54, 0.8],
];

// The arc experience travels along: guest (A) to young person (B)
const A = { x: 110, y: 250 };
const C = { x: 300, y: 30 };
const B = { x: 490, y: 250 };
const ARC = `M${A.x} ${A.y} Q${C.x} ${C.y} ${B.x} ${B.y}`;

function arcPoint(t: number) {
  const u = 1 - t;
  return {
    x: u * u * A.x + 2 * u * t * C.x + t * t * B.x,
    y: u * u * A.y + 2 * u * t * C.y + t * t * B.y,
  };
}

const SHOULDERS =
  "M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z";

function Figure({
  x,
  y,
  facing,
  fill,
}: {
  x: number;
  y: number;
  facing: number;
  fill: string | MotionValue<string>;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${facing}) scale(1.6)`}>
      <motion.path d={SHOULDERS} style={{ fill }} />
      <motion.circle cy={-16} r={13} style={{ fill }} />
    </g>
  );
}

function Beat({ p, i, children }: { p: MotionValue<number>; i: number; children: string }) {
  const [s, e] = WINDOWS[i];
  const first = i === 0;
  const range = first ? [e - 0.05, e] : [s, s + 0.05, e - 0.05, e];
  const opacity = useTransform(p, range, first ? [1, 0] : [0, 1, 1, 0]);
  const y = useTransform(p, range, first ? [0, -28] : [28, 0, 0, -28]);

  return (
    <motion.div style={{ opacity, y }} className="absolute inset-x-0 top-0">
      <span className="eyebrow text-clay">
        0{i + 1} <span className="text-earth/35">/ 03</span>
      </span>
      <p className="mt-4 font-serif text-[clamp(2rem,3.4vw,3.3rem)] leading-[1.08] text-earth">
        {children}
      </p>
    </motion.div>
  );
}

function Segment({ p, i }: { p: MotionValue<number>; i: number }) {
  const scaleX = useTransform(p, WINDOWS[i], [0, 1]);
  return (
    <span className="relative block h-px flex-1 overflow-hidden bg-earth/15">
      <motion.span style={{ scaleX }} className="absolute inset-0 block origin-left bg-clay" />
    </span>
  );
}

export default function WhyStory() {
  const track = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });

  // Experience travels along the arc
  const t = useTransform(p, [0.02, 0.8], [0, 1]);
  const dotX = useTransform(t, (v) => arcPoint(v).x);
  const dotY = useTransform(t, (v) => arcPoint(v).y);

  // The young person receives it
  const youngFill = useTransform(p, [0.76, 0.84], ["#2b1b17", "#c06a35"]);
  const halo = useTransform(p, [0.8, 0.88], [0, 1]);

  // Closing line
  const closeO = useTransform(p, [0.8, 0.86], [0, 1]);
  const closeY = useTransform(p, [0.8, 0.86], [28, 0]);
  const rule = useTransform(p, [0.84, 0.95], [0, 1]);

  return (
    <section id="why" className="bg-sand text-earth">
      <div className="mx-auto grid max-w-7xl px-6 md:px-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        {/* Left: the argument */}
        <div className="pt-28 lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:pt-0">
          <Reveal>
            <p className="eyebrow text-clay">Why The Commons exists</p>
          </Reveal>
          <h2 className="mt-6 font-serif text-5xl leading-[1.02] md:text-7xl">
            {HEADLINE.map((w, i) => (
              <span
                key={w}
                className="-mb-[0.12em] mr-[0.22em] inline-block overflow-hidden pb-[0.12em] align-bottom last:mr-0"
              >
                <motion.span
                  className={`inline-block ${i >= ACCENT_FROM ? "pr-[0.04em] italic text-clay" : ""}`}
                  initial={{ y: "110%" }}
                  whileInView={{ y: "0%" }}
                  viewport={{ once: true, margin: "-10%" }}
                  transition={{ duration: 1.1, delay: 0.1 + i * 0.07, ease: EASE }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
          </h2>
          <div className="mt-10 max-w-[32rem] space-y-5 text-lg leading-relaxed text-earth/75">
            <Reveal delay={0.3}>
              <p>
                Across Oke Ogun, people have spent years solving problems, leading communities and
                learning lessons that rarely make it into a book or classroom.
              </p>
            </Reveal>
            <Reveal delay={0.4}>
              <p className="text-earth">The Commons brings young people closer to that experience.</p>
            </Reveal>
          </div>
        </div>

        {/* Right: the story, driven by scroll */}
        <div ref={track} className="relative h-[260vh]">
          <div className="sticky top-0 flex h-svh flex-col justify-center pt-16">
            {/* Arc: from the one who has done it to the one who is ready */}
            <svg viewBox="0 0 600 320" className="w-full max-w-[560px] overflow-visible" aria-hidden>
              <path d={ARC} fill="none" stroke="#2b1b17" strokeOpacity={0.15} strokeDasharray="2 9" />
              <motion.path
                d={ARC}
                fill="none"
                stroke="#c06a35"
                strokeWidth={1.5}
                style={{ pathLength: t }}
              />
              {[0.33, 0.66].map((v) => {
                const pt = arcPoint(v);
                return <circle key={v} cx={pt.x} cy={pt.y} r={3} fill="#2b1b17" fillOpacity={0.25} />;
              })}

              <motion.circle
                cx={B.x}
                cy={B.y}
                r={62}
                fill="none"
                stroke="#c06a35"
                strokeOpacity={0.5}
                style={{ opacity: halo }}
              />

              <Figure x={A.x} y={A.y} facing={90} fill="#c06a35" />
              <Figure x={B.x} y={B.y} facing={-90} fill={youngFill} />

              <motion.circle cx={dotX} cy={dotY} r={7} fill="#c06a35" />
              <motion.circle cx={dotX} cy={dotY} r={16} fill="#c06a35" fillOpacity={0.18} />
            </svg>

            {/* Beats */}
            <div className="relative mt-10 h-[12rem] max-w-[34rem] lg:h-[13rem]">
              {BEATS.map((b, i) => (
                <Beat key={b} p={p} i={i}>
                  {b}
                </Beat>
              ))}

              <motion.div style={{ opacity: closeO, y: closeY }} className="absolute inset-x-0 top-0">
                <motion.span
                  style={{ scaleX: rule }}
                  className="block h-0.5 w-16 origin-left bg-clay"
                />
                <p className="mt-6 font-serif text-[clamp(2rem,3.4vw,3.3rem)] italic leading-[1.08] text-earth">
                  Experience becomes more useful when it is shared.
                </p>
              </motion.div>
            </div>

            <div className="mt-6 flex max-w-[34rem] gap-2">
              {WINDOWS.map((_, i) => (
                <Segment key={i} p={p} i={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}