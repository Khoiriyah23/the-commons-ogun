"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionStyle, type MotionValue } from "framer-motion";
import Reveal from "@/components/Reveal";

const ASKS = [
  { q: "Ask how they started.", seat: 2 },
  { q: "Ask about the mistake that changed their thinking.", seat: 5 },
  { q: "Ask what they would do differently if they had to begin again.", seat: 0 },
];
const PANELS = ASKS.length + 1; // three questions + closing panel

/* A small circle of eight: one seat asks, the line carries the question in */
function MiniCircle({ active, focus }: { active: number; focus: MotionValue<number> }) {
  const R = 44;
  const pos = (i: number) => {
    const a = ((i * 45 - 90) * Math.PI) / 180;
    return { x: Math.cos(a) * R, y: Math.sin(a) * R };
  };
  const a = pos(active);

  return (
    <svg viewBox="-60 -60 120 120" className="size-20 md:size-28" aria-hidden>
      <circle r={R} fill="none" stroke="#f5f1e8" strokeOpacity={0.14} strokeDasharray="1 5" />
      <motion.line
        x1={a.x}
        y1={a.y}
        x2={0}
        y2={0}
        stroke="#c06a35"
        strokeWidth={1.5}
        style={{ pathLength: focus }}
      />
      <motion.circle r={9} fill="#c06a35" style={{ opacity: focus }} fillOpacity={0.35} />
      {Array.from({ length: 8 }, (_, i) => {
        const p = pos(i);
        const on = i === active;
        return (
          <circle
            key={i}
            cx={p.x}
            cy={p.y}
            r={on ? 6 : 4}
            fill={on ? "#c06a35" : "#f5f1e8"}
            fillOpacity={on ? 1 : 0.45}
          />
        );
      })}
    </svg>
  );
}

function Panel({
  p,
  i,
  children,
}: {
  p: MotionValue<number>;
  i: number;
  children: (focus: MotionValue<number>) => React.ReactNode;
}) {
  const c = i / (PANELS - 1);
  const focus = useTransform(p, [c - 0.3, c, c + 0.3], [0, 1, 0]);
  const scale = useTransform(focus, [0, 1], [0.92, 1]);
  const opacity = useTransform(focus, [0, 1], [0.35, 1]);

  return (
    <div className="w-[var(--w)] shrink-0 pr-[4vw]">
      <motion.div style={{ scale, opacity }} className="h-[66svh] origin-left">
        {children(focus)}
      </motion.div>
    </div>
  );
}

export default function GatheringScroll() {
  const intro = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  // "Get closer": the headline's letters draw together as it arrives
  const { scrollYProgress: ip } = useScroll({ target: intro, offset: ["start end", "center center"] });
  const tracking = useTransform(ip, [0, 1], ["0.22em", "-0.01em"]);
  const headO = useTransform(ip, [0, 0.6], [0, 1]);

  // Horizontal journey through the questions
  const { scrollYProgress: p } = useScroll({ target: track, offset: ["start start", "end end"] });
  const bar = useTransform(p, [0, 1], [0, 1]);

  return (
    <section id="gathering" className="bg-earth text-sand">
      <div ref={intro} className="mx-auto max-w-7xl px-6 pt-28 md:px-12 md:pt-40">
        <Reveal>
          <p className="eyebrow text-clay">The gathering</p>
        </Reveal>
        <motion.h2
          style={{ letterSpacing: tracking, opacity: headO }}
          className="mt-6 max-w-5xl font-serif text-5xl leading-[1.02] md:text-7xl lg:text-8xl"
        >
          Get closer to the people doing the work.
        </motion.h2>
        <Reveal delay={0.15}>
          <p className="mt-8 max-w-2xl text-lg leading-relaxed text-sand/75">
            Our guest joins us to talk about their work as it happened, including the decisions they
            made and the lessons that took years to learn.
          </p>
        </Reveal>
      </div>

      <div ref={track} className="relative h-[320vh]">
        <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pt-16 [--pl:1.5rem] [--w:86vw] md:[--pl:3rem] lg:[--pl:max(3rem,calc((100vw_-_80rem)/2_+_3rem))] lg:[--w:62vw]">
          <motion.div
            style={
              {
                "--h": p,
                translate: "calc(var(--h) * (100vw - var(--pl) - 4 * var(--w))) 0",
              } as MotionStyle
            }
            className="flex pl-[var(--pl)]"
          >
            {ASKS.map((a, i) => (
              <Panel key={a.q} p={p} i={i}>
                {(focus) => (
                  <div className="flex h-full flex-col justify-between rounded-[2rem] border border-sand/10 bg-[#33211b] p-8 md:p-14">
                    <div className="flex items-start justify-between">
                      <MiniCircle active={a.seat} focus={focus} />
                      <span className="font-serif text-[clamp(4rem,9vw,9rem)] italic leading-none text-clay/80">
                        0{i + 1}
                      </span>
                    </div>
                    <p className="max-w-[18ch] font-serif text-[clamp(2.1rem,4.4vw,4.6rem)] leading-[1.05]">
                      {a.q}
                    </p>
                  </div>
                )}
              </Panel>
            ))}

            <Panel p={p} i={ASKS.length}>
              {(focus) => (
                <div className="flex h-full flex-col justify-center">
                  <motion.span
                    style={{ scaleX: focus }}
                    className="block h-0.5 w-20 origin-left bg-clay"
                  />
                  <p className="mt-8 font-serif text-[clamp(3rem,7vw,7.5rem)] italic leading-[1] text-clay">
                    That is The Commons.
                  </p>
                </div>
              )}
            </Panel>
          </motion.div>

          {/* progress */}
          <div className="mx-auto mt-10 w-full max-w-7xl px-6 md:px-12">
            <div className="h-px w-full bg-sand/10">
              <motion.div style={{ scaleX: bar }} className="h-px origin-left bg-clay" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}