"use client";

import { useRef, type PointerEvent } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/Magnetic";
import { openForm, type FormKind } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;

const SHOULDERS =
  "M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z";

type Door = {
  kind: FormKind;
  label: string;
  title: string;
  desc: string[];
  cta: string;
  card: string;
  sub: string;
  figure: string;
  button: string;
  fill: string;
  fillText: string;
};

const DOORS: Door[] = [
  {
    kind: "guest",
    label: "For our guests",
    title: "Pass something on.",
    desc: [
      "The Commons invites people whose work and service have made their communities better.",
      "Share what experience has taught you with young people who are ready to learn from it.",
    ],
    cta: "Join us as a guest",
    card: "bg-sand text-earth",
    sub: "text-earth/70",
    figure: "#c06a35",
    button: "bg-earth text-sand",
    fill: "bg-clay",
    fillText: "group-hover/btn:text-sand",
  },
  {
    kind: "member",
    label: "For young changemakers",
    title: "Come ready to learn.",
    desc: [
      "If you are trying to make a difference in your community, The Commons is a chance to learn from people who have been doing the work for years.",
      "Tell us what you are working on and what you want to learn.",
    ],
    cta: "Request an Invitation",
    card: "bg-clay text-sand",
    sub: "text-sand/85",
    figure: "#f5f1e8",
    button: "bg-earth text-sand",
    fill: "bg-sand",
    fillText: "group-hover/btn:text-earth",
  },
];

function DoorCard({ d, i, p }: { d: Door; i: number; p: MotionValue<number> }) {
  // Parallax: the two doors drift at different speeds
  const y = useTransform(p, [0, 1], i === 0 ? [40, -40] : [110, -110]);

  // Pointer tilt
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, (v) => v * -7), { stiffness: 120, damping: 16 });
  const ry = useSpring(useTransform(mx, (v) => v * 9), { stiffness: 120, damping: 16 });

  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.div style={{ y }} className="[perspective:1400px]">
      <motion.div
        initial={{ opacity: 0, y: 140, rotate: i === 0 ? -4 : 4 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={{ once: true, margin: "-12%" }}
        transition={{ duration: 1.4, delay: i * 0.15, ease: EASE }}
      >
        <motion.div
          onPointerMove={move}
          onPointerLeave={leave}
          style={{ rotateX: rx, rotateY: ry }}
          className={`group relative flex min-h-[36rem] flex-col items-center overflow-hidden rounded-b-3xl rounded-t-[240px] px-8 pb-12 pt-16 text-center shadow-[0_40px_80px_-30px_rgba(0,0,0,0.7)] md:min-h-[40rem] ${d.card}`}
        >
          {/* light through the door */}
          <span className="pointer-events-none absolute inset-x-0 top-0 h-2/3 rounded-t-[240px] bg-[radial-gradient(60%_60%_at_50%_0%,rgba(255,255,255,0.35),transparent)] opacity-0 transition-opacity duration-700 group-hover:opacity-100" />

          {/* the seat waiting for them */}
          <div className="relative mb-10 size-20">
            <span
              className="absolute inset-0 rounded-full border opacity-30 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-125"
              style={{ borderColor: d.figure }}
            />
            <svg viewBox="-40 -40 80 80" className="relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1" aria-hidden>
              <g transform="translate(0 4) scale(0.9)">
                <path d={SHOULDERS} fill={d.figure} />
                <circle cy={-16} r={13} fill={d.figure} />
              </g>
            </svg>
          </div>

          <p className="eyebrow relative opacity-70">{d.label}</p>
          <h3 className="relative mt-5 font-serif text-5xl leading-[1.02] md:text-6xl">{d.title}</h3>
          <div className={`relative mt-6 max-w-sm space-y-4 leading-relaxed ${d.sub}`}>
            {d.desc.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>

          <div className="relative mt-auto pt-10">
            <Magnetic>
              <button
                type="button"
                onClick={() => openForm(d.kind)}
                className={`group/btn relative overflow-hidden rounded-full px-8 py-4 text-sm font-medium ${d.button}`}
              >
                <span
                  className={`absolute inset-0 translate-y-full rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-y-0 ${d.fill}`}
                />
                <span className={`relative flex items-center gap-2 transition-colors duration-500 ${d.fillText}`}>
                  {d.cta}
                  <span className="transition-transform duration-500 group-hover/btn:translate-x-1">→</span>
                </span>
              </button>
            </Magnetic>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// overlap: slide up over the end of BeliefScroll (only when it is the section above)
export default function InvitationsDoors({ overlap = false }: { overlap?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section
      id="invitations"
      ref={ref}
      className={`relative z-10 bg-forest text-sand ${overlap ? "-mt-[35svh]" : ""}`}
    >
      <div className="mx-auto max-w-7xl px-6 pb-40 pt-16 md:px-12 md:pb-56 md:pt-24">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Reveal>
              <p className="eyebrow text-clay">Who gets invited to The Commons?</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-6 font-serif text-5xl leading-[1.02] md:text-7xl">Two ways to take part.</h2>
            </Reveal>
          </div>
        </div>

        <div className="mt-20 grid gap-10 md:grid-cols-2 md:gap-8">
          {DOORS.map((d, i) => (
            <DoorCard key={d.kind} d={d} i={i} p={p} />
          ))}
        </div>
      </div>
    </section>
  );
}