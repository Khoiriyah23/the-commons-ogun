"use client";

import { useState } from "react";
import { motion, type Variants } from "framer-motion";
import Reveal from "@/components/Reveal";
import Magnetic from "@/components/Magnetic";
import { openForm } from "@/lib/form";

const EASE = [0.22, 1, 0.36, 1] as const;
const SEATS = 8;
const EMPTY_SEAT = 7; // the guest's seat, top-left, as in the logo
const R = 150;

const SHOULDERS =
  "M-32 16 C-32 2 -18 -2 0 -2 C18 -2 32 2 32 16 C32 22 26 24 0 24 C-26 24 -32 22 -32 16Z";

const TICKET = [
  { label: "Guest", value: "To be announced", note: "" },
  { label: "Date", value: "Coming soon", note: "" },
  { label: "Location", value: "Oke Ogun", note: "The exact location is shared with confirmed guests." },
];

const seat: Variants = {
  hidden: { opacity: 0, y: 40, scale: 0.6 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 1.2, delay: 0.2 + i * 0.08, ease: EASE },
  }),
};

/* Seven people already seated. One seat is still waiting for its guest. */
function EmptySeatCircle() {
  const emptyAngle = (EMPTY_SEAT * 360) / SEATS - 90; // SVG angle, clockwise from +x
  const compass = emptyAngle + 90; // CSS angle, clockwise from 12 o'clock

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      {/* the light searching the circle, coming to rest on the empty seat */}
      <motion.div
        className="absolute inset-0 rounded-full bg-[conic-gradient(from_-22deg,transparent_0deg,rgba(192,106,53,0.28)_22deg,transparent_44deg)]"
        initial={{ rotate: 0, opacity: 0 }}
        whileInView={{ rotate: compass + 360, opacity: 1 }}
        viewport={{ once: true, margin: "-15%" }}
        transition={{ duration: 3, delay: 1, ease: [0.65, 0, 0.35, 1] }}
      />

      <motion.svg
        viewBox="-220 -220 440 440"
        className="relative h-full w-full overflow-visible"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-15%" }}
        aria-hidden
      >
        <circle r={R} fill="none" stroke="#f5f1e8" strokeOpacity={0.15} strokeDasharray="2 10" />
        <circle r={205} fill="none" stroke="#f5f1e8" strokeOpacity={0.06} />

        {Array.from({ length: SEATS }, (_, i) => {
          const angle = (i * 360) / SEATS - 90;
          const rad = (angle * Math.PI) / 180;
          const x = Math.cos(rad) * R;
          const y = Math.sin(rad) * R;
          const empty = i === EMPTY_SEAT;

          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${angle - 90})`}>
              {empty ? (
                <motion.g
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: [0, 1, 0.45, 1] }}
                  viewport={{ once: true }}
                  transition={{ duration: 2.4, delay: 3.6, repeat: Infinity, repeatType: "mirror" }}
                >
                  <path d={SHOULDERS} fill="none" stroke="#c06a35" strokeWidth={2} strokeDasharray="4 4" />
                  <circle cy={-16} r={13} fill="none" stroke="#c06a35" strokeWidth={2} strokeDasharray="4 4" />
                </motion.g>
              ) : (
                <motion.g variants={seat} custom={i}>
                  <path d={SHOULDERS} fill="#f5f1e8" fillOpacity={0.9} />
                  <circle cy={-16} r={13} fill="#f5f1e8" fillOpacity={0.9} />
                </motion.g>
              )}
            </g>
          );
        })}
      </motion.svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <motion.p
          className="eyebrow text-clay"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          Guest
        </motion.p>
        <motion.p
          className="mt-3 font-serif text-3xl italic text-sand md:text-4xl"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 1.4, duration: 1, ease: EASE }}
        >
          To be announced
        </motion.p>
      </div>
    </div>
  );
}

export default function NextGathering() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = new FormData(e.currentTarget).get("email");
    setState("loading");
    try {
      const r = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "newsletter", email }),
      });
      setState(r.ok ? "done" : "error");
    } catch {
      setState("error");
    }
  }

  return (
    <section id="next" className="overflow-x-clip bg-earth text-sand">
      <div className="mx-auto max-w-7xl px-6 pb-16 pt-28 md:px-12 md:pb-20 md:pt-40">
        <div className="grid items-center gap-16 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <Reveal>
              <p className="eyebrow text-clay">Next at The Commons</p>
            </Reveal>
            <Reveal delay={0.1}>
              <h2 className="mt-6 max-w-xl font-serif text-5xl leading-[1.02] md:text-7xl">
                Who is coming to The Commons next?
              </h2>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="mt-10">
                <Magnetic>
                  <button
                    type="button"
                    onClick={() => openForm("member")}
                    className="group relative overflow-hidden rounded-full bg-clay px-8 py-4 text-sm font-medium text-sand"
                  >
                    <span className="absolute inset-0 translate-y-full rounded-full bg-sand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0" />
                    <span className="relative transition-colors duration-500 group-hover:text-earth">
                      Request an Invitation
                    </span>
                  </button>
                </Magnetic>
              </div>
            </Reveal>
          </div>

          <EmptySeatCircle />
        </div>

        {/* The invitation, as a ticket */}
        <div className="mt-20 [perspective:1600px]">
          <motion.div
            initial={{ opacity: 0, rotateX: 28, y: 60 }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true, margin: "-10%" }}
            transition={{ duration: 1.4, ease: EASE }}
            className="relative grid origin-top rounded-3xl bg-[#33211b] md:grid-cols-3"
          >
            {/* notches where the ticket tears */}
            {[1, 2].map((n) => (
              <span key={n} className="hidden md:contents" aria-hidden>
                <span
                  className="absolute -top-3 size-6 -translate-x-1/2 rounded-full bg-earth"
                  style={{ left: `${(n * 100) / 3}%` }}
                />
                <span
                  className="absolute -bottom-3 size-6 -translate-x-1/2 rounded-full bg-earth"
                  style={{ left: `${(n * 100) / 3}%` }}
                />
              </span>
            ))}

            {TICKET.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.4 + i * 0.12, ease: EASE }}
                className={`p-8 md:p-10 ${i > 0 ? "border-t border-dashed border-sand/15 md:border-l md:border-t-0" : ""}`}
              >
                <p className="eyebrow flex items-center gap-2 text-clay">
                  {i === 0 && <span className="block size-1.5 animate-pulse rounded-full bg-clay" />}
                  {c.label}
                </p>
                <p className="mt-6 font-serif text-4xl">{c.value}</p>
                {c.note && <p className="mt-4 text-sm leading-relaxed text-sand/60">{c.note}</p>}
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Newsletter */}
        <Reveal delay={0.1}>
          <div className="mt-20 max-w-xl border-t border-sand/15 pt-10">
            {state === "done" ? (
              <div className="flex items-center gap-4">
                <svg viewBox="0 0 40 40" className="size-10 shrink-0" aria-hidden>
                  <motion.circle
                    cx={20}
                    cy={20}
                    r={18}
                    fill="none"
                    stroke="#c06a35"
                    strokeWidth={1.5}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.8, ease: EASE }}
                  />
                  <motion.path
                    d="M12 20.5 L18 26 L28 14"
                    fill="none"
                    stroke="#c06a35"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.6, delay: 0.6, ease: EASE }}
                  />
                </svg>
                <motion.p
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.8, delay: 0.3, ease: EASE }}
                  className="font-serif text-3xl"
                >
                  Thank you. We will let you know.
                </motion.p>
              </div>
            ) : (
              <form onSubmit={submit}>
                <p className="text-lg text-sand/80">Want to know when the next guest is announced?</p>
                <p className="mt-1 text-sand/60">Leave your email and we will let you know.</p>
                <div className="group relative mt-6 flex items-center gap-3 border-b border-sand/25">
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="Email address"
                    className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-sand/30"
                  />
                  <button
                    disabled={state === "loading"}
                    className="group/btn flex shrink-0 items-center gap-2 px-2 text-sm text-clay transition-colors hover:text-sand disabled:opacity-50"
                  >
                    {state === "loading" ? "Sending…" : "Keep me posted"}
                    <span className="transition-transform duration-500 group-hover/btn:translate-x-1">→</span>
                  </button>
                  {/* underline that draws on focus */}
                  <span className="absolute -bottom-px left-0 h-px w-full origin-left scale-x-0 bg-clay transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-focus-within:scale-x-100" />
                </div>
                {state === "error" && (
                  <p className="mt-2 text-sm text-clay">Something went wrong. Please try again.</p>
                )}
              </form>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}