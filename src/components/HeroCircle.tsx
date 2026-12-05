"use client";

import { useRef, useSyncExternalStore, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import Magnetic from "@/components/Magnetic";
import { openForm } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;
const SEATS = 8;
const GUEST_SEAT = 7; // top-left, the clay seat (as in the logo)
const R = 330; // ring radius in SVG units (viewBox is 1000 wide)

const HEADLINE: { t: string; accent?: boolean }[][] = [
  [{ t: "Learn" }, { t: "from" }, { t: "people" }],
  [{ t: "who" }, { t: "have" }, { t: "made" }, { t: "a" }],
  [{ t: "difference", accent: true }, { t: "here." }],
];

const STAGE_LINE =
  "Come to listen, ask questions and learn what it takes to make a difference.";

function useMediaQuery(query: string) {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/* ---------- The circle ---------- */

function Seat({ i }: { i: number }) {
  const guest = i === GUEST_SEAT;
  const angle = (i * 360) / SEATS - 90;
  const rad = (angle * Math.PI) / 180;
  const x = Math.cos(rad) * R;
  const y = Math.sin(rad) * R;
  const delay = 0.35 + i * 0.09 + (guest ? 0.55 : 0);

  return (
    // Local frame: -y points to the centre of the circle
    <g transform={`translate(${x} ${y}) rotate(${angle - 90})`}>
      {/* thread to the centre */}
      <motion.line
        x1={0}
        y1={-40}
        x2={0}
        y2={-(R - 70)}
        stroke={guest ? "#c06a35" : "#f5f1e8"}
        strokeWidth={1}
        initial={{ pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: guest ? 0.55 : 0.16 }}
        transition={{ duration: 1.4, delay: 1.9 + i * 0.06, ease: EASE }}
      />

      <motion.g
        initial={{ y: 260, opacity: 0, scale: 0.6, rotate: i % 2 ? 35 : -35 }}
        animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
        transition={{ duration: 1.6, delay, ease: EASE }}
      >
        {guest && (
          <motion.circle
            r={46}
            fill="none"
            stroke="#c06a35"
            strokeWidth={1.5}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0, 0.7, 0], scale: [0.8, 1.5, 1.8] }}
            transition={{ duration: 3.2, delay: delay + 1, repeat: Infinity, ease: "easeOut" }}
          />
        )}
        {/* shoulders, seen from above */}
        <path
          d="M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z"
          fill={guest ? "#c06a35" : "#f5f1e8"}
          opacity={guest ? 1 : 0.92}
        />
        {/* head */}
        <circle cy={-16} r={13} fill={guest ? "#c06a35" : "#f5f1e8"} opacity={guest ? 1 : 0.92} />
      </motion.g>
    </g>
  );
}

function Circle({ reduce }: { reduce: boolean }) {
  return (
    <div className="relative h-full w-full">
      {/* slow orbit of the whole circle */}
      <motion.div
        className="absolute inset-0"
        animate={reduce ? undefined : { rotate: 360 }}
        transition={{ duration: 240, repeat: Infinity, ease: "linear" }}
      >
        <svg viewBox="-500 -500 1000 1000" className="h-full w-full overflow-visible" aria-hidden>
          <defs>
            <radialGradient id="hearth" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(230)">
              <stop offset="0%" stopColor="#e08a4f" stopOpacity="0.55" />
              <stop offset="45%" stopColor="#c06a35" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#c06a35" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* the shared space in the middle */}
          <motion.circle
            r={230}
            fill="url(#hearth)"
            initial={{ opacity: 0 }}
            animate={reduce ? { opacity: 0.8 } : { opacity: [0.55, 1, 0.55] }}
            transition={reduce ? { duration: 1 } : { duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          />

          {/* rings */}
          <motion.circle
            r={470}
            fill="none"
            stroke="#f5f1e8"
            strokeOpacity={0.07}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.4, delay: 0.2, ease: EASE }}
          />
          <motion.circle
            r={R}
            fill="none"
            stroke="#f5f1e8"
            strokeOpacity={0.2}
            strokeDasharray="2 12"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.6, delay: 0.3 }}
          />
          <motion.circle
            r={150}
            fill="none"
            stroke="#f5f1e8"
            strokeOpacity={0.08}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2, delay: 1.2, ease: EASE }}
          />

          {Array.from({ length: SEATS }, (_, i) => (
            <Seat key={i} i={i} />
          ))}
        </svg>
      </motion.div>

      {/* a question being passed around the circle */}
      {!reduce && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0, rotate: -90 }}
          animate={{ opacity: 1, rotate: 270 }}
          transition={{
            opacity: { delay: 2.6, duration: 1 },
            rotate: { delay: 2.6, duration: 16, repeat: Infinity, ease: "linear" },
          }}
        >
          <span className="absolute left-[83%] top-1/2 block size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-clay shadow-[0_0_18px_4px_rgba(192,106,53,0.6)]" />
        </motion.div>
      )}
    </div>
  );
}

/* ---------- Oke Ogun rock domes ---------- */

function Rocks({ p, reduce }: { p: MotionValue<number>; reduce: boolean }) {
  const yBack = useTransform(p, [0, 1], [0, reduce ? 0 : 170]);
  const yMid = useTransform(p, [0, 1], [0, reduce ? 0 : 80]);

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0" aria-hidden>
      <motion.svg
        style={{ y: yBack }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, delay: 0.1, ease: EASE }}
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 h-[34vh] w-full"
      >
        <path
          fill="#5a3322"
          fillOpacity={0.75}
          d="M0 320 L0 210 C60 200 110 170 170 168 C240 166 270 205 330 200 C380 196 400 120 470 112 C550 104 580 190 640 196 C700 202 760 186 820 184 C880 182 900 140 960 100 C1010 68 1080 70 1120 120 C1150 158 1180 190 1240 192 C1300 194 1380 176 1440 180 L1440 320 Z"
        />
      </motion.svg>
      <motion.svg
        style={{ y: yMid }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.8, delay: 0.25, ease: EASE }}
        viewBox="0 0 1440 320"
        preserveAspectRatio="xMidYMax slice"
        className="absolute bottom-0 h-[26vh] w-full"
      >
        <path
          fill="#1a2e1a"
          fillOpacity={0.96}
          d="M0 320 L0 250 C80 248 120 236 180 200 C240 160 330 150 390 196 C430 228 470 250 560 252 C660 254 760 246 860 248 C960 250 1040 238 1100 214 C1160 190 1210 140 1290 150 C1360 158 1400 214 1440 226 L1440 320 Z"
        />
      </motion.svg>
      {/* foreground melts into the sand of the next section */}
      <svg
        viewBox="0 0 1440 60"
        preserveAspectRatio="none"
        className="absolute bottom-[-1px] h-[7vh] w-full"
      >
        <path fill="#f5f1e8" d="M0 60 L0 34 C200 22 420 12 720 20 C1020 28 1240 18 1440 10 L1440 60 Z" />
      </svg>
    </div>
  );
}

/* ---------- Text ---------- */

function ScrollWord({
  p,
  range,
  accent,
  children,
}: {
  p: MotionValue<number>;
  range: [number, number];
  accent?: boolean;
  children: string;
}) {
  const opacity = useTransform(p, range, [0.12, 1]);
  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.24em] inline-block ${accent ? "italic text-clay" : ""}`}
    >
      {children}
    </motion.span>
  );
}

/* ---------- Hero ---------- */

export default function HeroCircle() {
  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Camera: the circle slides to centre, then we are drawn into it
  const ringScale = useTransform(p, [0, 0.65], [1, reduce ? 1 : 2.6]);
  const ringRotate = useTransform(p, [0, 1], [0, reduce ? 0 : 50]);
  const shift = useTransform(p, [0, 0.5], [1, 0]);

  // Pointer tilt (desktop)
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const tiltY = useTransform(sx, (v) => v * 14);
  const tiltX = useTransform(sy, (v) => v * -10);

  // Stage 1 out
  const introO = useTransform(p, [0.06, 0.28], [1, 0]);
  const introY = useTransform(p, [0, 0.28], [0, reduce ? 0 : -90]);
  const introBlur = useTransform(p, [0.06, 0.28], ["blur(0px)", reduce ? "blur(0px)" : "blur(10px)"]);

  // Stage 2 in
  const stageO = useTransform(p, [0.4, 0.52], [0, 1]);
  const stageY = useTransform(p, [0.4, 0.6], [40, 0]);
  const dim = useTransform(p, [0.25, 0.65], [0, 0.6]);
  const cueO = useTransform(p, [0, 0.04], [1, 0]);

  const words = STAGE_LINE.split(" ");

  const onMove = (e: PointerEvent) => {
    if (!isDesktop || reduce) return;
    mx.set(e.clientX / window.innerWidth - 0.5);
    my.set(e.clientY / window.innerHeight - 0.5);
  };

  const lineStart = HEADLINE.map((_, li) =>
    HEADLINE.slice(0, li).reduce((n, l) => n + l.length, 0),
  );

  return (
    <section id="top" ref={ref} className="relative h-[280vh] bg-earth">
      <div
        onPointerMove={onMove}
        className="sticky top-0 h-svh overflow-hidden bg-[radial-gradient(120%_90%_at_70%_100%,#8a4a27_0%,#3d2218_45%,#2b1b17_80%)]"
      >
        {/* The circle */}
        <motion.div
          style={{ scale: ringScale, rotate: ringRotate, "--shift": shift } as MotionStyle}
          className="absolute left-1/2 top-[40%] size-[min(130vw,80svh)] -translate-x-1/2 -translate-y-1/2 opacity-45 lg:top-1/2 lg:size-[min(86svh,58vw)] lg:translate-x-[calc(-50%+var(--shift)*22vw)] lg:opacity-100"
        >
          <div className="h-full w-full [perspective:1400px]">
            <motion.div style={{ rotateX: tiltX, rotateY: tiltY }} className="h-full w-full">
              <Circle reduce={reduce} />
            </motion.div>
          </div>
        </motion.div>

        {/* Focus: the room darkens as we move in */}
        <motion.div style={{ opacity: dim }} className="pointer-events-none absolute inset-0 bg-[#140c0a]" />

        <Rocks p={p} reduce={reduce} />

        {/* Stage 1: headline */}
        <motion.div
          style={{ opacity: introO, y: introY, filter: introBlur }}
          className="relative z-10 flex h-full items-center pt-16"
        >
          <div className="mx-auto w-full max-w-7xl px-6 md:px-12">
            <div className="mx-auto max-w-[640px] text-center lg:mx-0 lg:text-left">
              <h1 className="font-serif text-[clamp(2.7rem,6.4vw,6rem)] leading-[1] tracking-[-0.01em] text-sand">
                {HEADLINE.map((line, li) => (
                  <span key={li} className="block">
                    {line.map((word, wi) => {
                      const d = 0.5 + (lineStart[li] + wi) * 0.06;
                      return (
                        <span
                          key={word.t}
                          className="-mb-[0.14em] mr-[0.22em] inline-block overflow-hidden pb-[0.14em] align-bottom last:mr-0"
                        >
                          <motion.span
                            className={`relative inline-block ${word.accent ? "pr-[0.06em] italic text-clay" : ""}`}
                            initial={{ y: "110%", rotate: 4 }}
                            animate={{ y: "0%", rotate: 0 }}
                            transition={{ duration: 1.1, delay: d, ease: EASE }}
                          >
                            {word.t}
                            {word.accent && (
                              <svg
                                viewBox="0 0 200 14"
                                preserveAspectRatio="none"
                                className="absolute -bottom-[0.02em] left-0 h-[0.18em] w-full overflow-visible"
                                aria-hidden
                              >
                                <motion.path
                                  d="M3 10 C 55 3, 140 2, 197 7"
                                  fill="none"
                                  stroke="#c06a35"
                                  strokeWidth={3}
                                  strokeLinecap="round"
                                  initial={{ pathLength: 0 }}
                                  animate={{ pathLength: 1 }}
                                  transition={{ duration: 1.1, delay: 1.7, ease: EASE }}
                                />
                              </svg>
                            )}
                          </motion.span>
                        </span>
                      );
                    })}
                  </span>
                ))}
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 1.35, ease: EASE }}
                className="mx-auto mt-8 max-w-[30rem] text-[1.05rem] leading-relaxed text-sand/75 md:text-lg lg:mx-0"
              >
                Every two months, young changemakers sit with people whose leadership and service have
                shaped communities across Oke Ogun.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 1.6, ease: EASE }}
                className="mt-10 flex flex-col items-center gap-5 sm:flex-row lg:items-center"
              >
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => openForm("member")}
                    className="group relative overflow-hidden rounded-full bg-clay px-8 py-4 text-[0.95rem] font-medium text-sand transition-colors"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-sand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0" />
                    <span className="relative transition-colors duration-500 group-hover:text-earth">
                      Request an Invitation
                    </span>
                  </button>
                </Magnetic>
                <span className="flex items-center gap-3 text-sm text-sand/55">
                  <span className="block size-1.5 rounded-full bg-clay" />
                  Every two months · Oke Ogun
                </span>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Stage 2: inside the circle */}
        <motion.div
          style={{ opacity: stageO, y: stageY }}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center px-6"
        >
          <span className="absolute left-1/2 top-1/2 size-[min(80vw,75svh)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(20,12,10,0.82),rgba(20,12,10,0.55)_60%,transparent)]" />
          <div className="relative max-w-[16ch] text-center font-serif text-[clamp(2.2rem,5vw,4.6rem)] leading-[1.06] text-sand md:max-w-[19ch]">
            {words.map((word, i) => {
              const start = 0.46 + (i / words.length) * 0.32;
              const isAccent = word.startsWith("difference");
              return (
                <ScrollWord key={i} p={p} range={[start, start + 0.05]} accent={isAccent}>
                  {word}
                </ScrollWord>
              );
            })}
          </div>
        </motion.div>

        {/* Scroll cue */}
        <motion.div
          style={{ opacity: cueO }}
          className="absolute bottom-[9vh] left-1/2 z-10 hidden -translate-x-1/2 lg:block"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.4, duration: 1 }}
            className="flex flex-col items-center gap-3"
          >
            <span className="eyebrow text-sand/60">Scroll</span>
            <span className="relative block h-10 w-px overflow-hidden bg-sand/15">
              <motion.span
                className="absolute inset-x-0 top-0 block h-1/2 bg-clay"
                animate={reduce ? undefined : { y: ["-100%", "200%"] }}
                transition={{ duration: 1.8, repeat: Infinity, ease: EASE }}
              />
            </span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}