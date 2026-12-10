"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { site } from "@/lib/site";
import { openForm } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;
const WORDMARK = "THE COMMONS".split("");

const explore = [
  { href: "#why", label: "Why The Commons" },
  { href: "#gathering", label: "The gathering" },
  { href: "#invitations", label: "Invitations" },
  { href: "#next", label: "Next gathering" },
  { href: "#questions", label: "Questions" },
];

/* Link with an underline that sweeps in on hover */
const link =
  "group/link relative w-fit text-left text-sand/70 transition-colors duration-300 hover:text-sand";
function Sweep() {
  return (
    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-clay transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:origin-left group-hover/link:scale-x-100" />
  );
}

function Col({ title, i, children }: { title: string; i: number; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-5%" }}
      transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: EASE }}
    >
      <p className="eyebrow text-clay">{title}</p>
      <ul className="mt-6 flex flex-col gap-3.5">{children}</ul>
    </motion.div>
  );
}

function Letter({ p, i, ch }: { p: MotionValue<number>; i: number; ch: string }) {
  const start = 0.35 + i * 0.03;
  const y = useTransform(p, [start, start + 0.35], ["100%", "0%"]);
  return (
    <motion.span style={{ y }} className="inline-block">
      {ch === " " ? "\u00a0" : ch}
    </motion.span>
  );
}

/* Back to top: a small circle of eight that turns as you hover */
function BackToTop() {
  return (
    <a href="#top" className="group flex items-center gap-3 text-sand/45 transition-colors hover:text-clay">
      Back to top
      <span className="relative grid size-10 place-items-center">
        <svg
          viewBox="-20 -20 40 40"
          className="absolute inset-0 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[135deg]"
          aria-hidden
        >
          {Array.from({ length: 8 }, (_, i) => {
            const a = ((i * 45 - 90) * Math.PI) / 180;
            return (
              <circle
                key={i}
                cx={Math.cos(a) * 16}
                cy={Math.sin(a) * 16}
                r={i === 7 ? 2 : 1.3}
                fill={i === 7 ? "#c06a35" : "currentColor"}
              />
            );
          })}
        </svg>
        <span className="transition-transform duration-500 group-hover:-translate-y-0.5">↑</span>
      </span>
    </a>
  );
}

/* Round icon link: clay rises from below on hover, like the buttons */
function Social({
  href,
  label,
  external = false,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group/icon relative grid size-12 place-items-center overflow-hidden rounded-full border border-sand/15 text-sand/70 transition-colors duration-500 hover:border-clay hover:text-sand focus-visible:border-clay focus-visible:text-sand"
    >
      <span className="absolute inset-0 translate-y-full rounded-full bg-clay transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/icon:translate-y-0 group-focus-visible/icon:translate-y-0" />
      <svg
        viewBox="0 0 24 24"
        className="relative size-5 transition-transform duration-500 group-hover/icon:scale-110"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {children}
      </svg>
    </a>
  );
}

export default function FooterCircle() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end end"] });

  return (
    <footer ref={ref} className="relative overflow-hidden bg-[#1d110e] text-sand">
      <div className="mx-auto max-w-7xl px-6 pt-24 md:px-12 md:pt-32">
        <div className="grid gap-14 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-5%" }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <div className="flex items-center gap-3">
              <Image src="/mark-light.png" alt="" width={48} height={48} className="size-12" />
              <span className="font-serif text-xl tracking-[0.08em]">THE COMMONS</span>
            </div>
            <p className="mt-6 max-w-xs leading-relaxed text-sand/60">{site.tagline}</p>
            <p className="mt-6 flex items-center gap-2 text-sm text-clay">
              <span className="block size-1.5 animate-pulse rounded-full bg-clay" />
              Every two months · Oke Ogun
            </p>
          </motion.div>

          <Col title="Explore" i={1}>
            {explore.map((l) => (
              <li key={l.href}>
                <a href={l.href} className={link}>
                  {l.label}
                  <Sweep />
                </a>
              </li>
            ))}
          </Col>

          <Col title="Take part" i={2}>
            <li>
              <button type="button" onClick={() => openForm("guest")} className={link}>
                Join us as a guest
                <Sweep />
              </button>
            </li>
            <li>
              <button type="button" onClick={() => openForm("member")} className={link}>
                Request an Invitation
                <Sweep />
              </button>
            </li>
            <li>
              <button type="button" onClick={() => openForm("recommend")} className={link}>
                Recommend someone
                <Sweep />
              </button>
            </li>
          </Col>

          <Col title="Connect" i={3}>
            <li className="flex gap-3">
              <Social href={site.instagram} label="Instagram" external>
                <rect x={3} y={3} width={18} height={18} rx={5} />
                <circle cx={12} cy={12} r={4} />
                <circle cx={17.5} cy={6.5} r={0.9} fill="currentColor" stroke="none" />
              </Social>
              <Social href={`mailto:${site.email}`} label="Email">
                <rect x={3} y={5} width={18} height={14} rx={2.5} />
                <path d="M3.5 7 12 13l8.5-6" />
              </Social>
              <Social href={site.whatsapp} label="WhatsApp" external>
                <path d="M20.5 11.6a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.3-4.4a8.5 8.5 0 1 1 15.7-4.5Z" />
                <path d="M9.2 8.6c.2-.4.5-.5.8-.5h.4l1 2.2-.7.9c.5 1.1 1.4 2 2.5 2.5l.9-.7 2.2 1v.4c0 .3-.1.6-.5.8-.6.4-1.4.5-2.1.3a6.6 6.6 0 0 1-4.4-4.4c-.2-.7-.1-1.5.3-2.1Z" />
              </Social>
            </li>
          </Col>
        </div>

        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-sand/10 py-6 text-xs text-sand/45 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} The Commons. Invitations are free. Places are limited.</p>
          <BackToTop />
        </div>
      </div>

      {/* The wordmark rises letter by letter as you reach the bottom */}
      <div
        aria-hidden
        className="pointer-events-none -mb-[0.14em] select-none overflow-hidden whitespace-nowrap text-center font-serif text-[clamp(3rem,17vw,18rem)] leading-[0.85] text-sand/[0.07]"
      >
        {WORDMARK.map((ch, i) => (
          <Letter key={i} p={p} i={i} ch={ch} />
        ))}
      </div>
    </footer>
  );
}