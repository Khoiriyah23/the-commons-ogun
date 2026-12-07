"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

const WORDS = "The people who change a place rarely do it alone.".split(" ");
const SEATS = 8;
const GUEST_SEAT = 7;

const SHOULDERS =
  "M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z";

function Word({ p, i, children }: { p: MotionValue<number>; i: number; children: string }) {
  const start = 0.03 + (i / WORDS.length) * 0.27;
  const opacity = useTransform(p, [start, start + 0.05], [0.18, 1]);
  const y = useTransform(p, [start, start + 0.05], [18, 0]);
  return (
    <motion.span style={{ opacity, y }} className="mr-[0.22em] inline-block last:mr-0">
      {children}
    </motion.span>
  );
}

/* People arrive from the edges and sit down around the words */
function Arriving({ p, i }: { p: MotionValue<number>; i: number }) {
  const guest = i === GUEST_SEAT;
  const angle = (i * 360) / SEATS - 90;
  const rad = (angle * Math.PI) / 180;
  const start = 0.3 + i * 0.02;
  const f = useTransform(p, [start, start + 0.18], [0, 1]);

  // ellipse around the text; starts far outside the screen
  const left = useTransform(f, (v) => `${50 + Math.cos(rad) * (44 + (1 - v) * 45)}%`);
  const top = useTransform(f, (v) => `${50 + Math.sin(rad) * (40 + (1 - v) * 45)}%`);
  const opacity = useTransform(f, [0, 0.3, 1], [0, 1, 1]);

  return (
    <motion.div
      style={{ left, top, opacity }}
      className="absolute size-9 -translate-x-1/2 -translate-y-1/2 md:size-14"
    >
      <svg viewBox="-40 -40 80 80" className="h-full w-full overflow-visible" aria-hidden>
        <g transform={`rotate(${angle - 90})`}>
          <path d={SHOULDERS} fill={guest ? "#2b1b17" : "#f5f1e8"} />
          <circle cy={-16} r={13} fill={guest ? "#2b1b17" : "#f5f1e8"} />
        </g>
      </svg>
    </motion.div>
  );
}

export default function BeliefScroll() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const eyebrowO = useTransform(p, [0, 0.06], [0.4, 1]);
  // The circle opens into the next section
  const open = useTransform(p, [0.66, 0.82], [0, 1]);

  return (
    <section ref={ref} className="relative h-[300vh] bg-clay text-sand">
      <div className="sticky top-0 flex h-svh flex-col items-center justify-center overflow-hidden px-6 text-center">
        {Array.from({ length: SEATS }, (_, i) => (
          <Arriving key={i} p={p} i={i} />
        ))}

        <motion.p style={{ opacity: eyebrowO }} className="eyebrow relative mb-10 text-sand/80">
          Our belief
        </motion.p>
        <h2 className="relative max-w-[14ch] font-serif text-[clamp(2.6rem,7vw,7.5rem)] leading-[0.98] md:max-w-5xl">
          {WORDS.map((w, i) => (
            <Word key={i} p={p} i={i}>
              {w}
            </Word>
          ))}
        </h2>

        {/* forest opens from the centre of the circle */}
        <motion.div
          style={{ scale: open }}
          className="pointer-events-none absolute left-1/2 top-1/2 size-[160vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-forest"
        />
      </div>
    </section>
  );
}