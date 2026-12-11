"use client";

import { useActionState, useEffect, useRef } from "react";
import { changePassword, type PasswordState } from "./actions";
import { useToast } from "../Toaster";

const field =
  "mt-2 w-full rounded-2xl bg-white/70 px-4 py-3 outline-none ring-1 ring-earth/15 transition-shadow focus:ring-clay";

export default function PasswordForm({ first }: { first: boolean }) {
  const [state, action, pending] = useActionState<PasswordState, FormData>(changePassword, null);
  const { show } = useToast();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.ok) {
      show("Password changed");
      formRef.current?.reset();
    }
  }, [state, show]);

  return (
    <form ref={formRef} action={action} className="mt-10 space-y-5 rounded-3xl bg-white/60 p-6 ring-1 ring-earth/10 md:p-8">
      <h2 className="font-serif text-3xl">{first ? "Set your password" : "Change password"}</h2>
      <label className="block">
        <span className="eyebrow text-earth/45">{first ? "Temporary password" : "Current password"}</span>
        <input name="current" type="password" required autoComplete="current-password" className={field} />
      </label>
      <label className="block">
        <span className="eyebrow text-earth/45">New password</span>
        <input name="next" type="password" required minLength={10} autoComplete="new-password" className={field} />
      </label>
      <label className="block">
        <span className="eyebrow text-earth/45">Confirm new password</span>
        <input name="confirm" type="password" required minLength={10} autoComplete="new-password" className={field} />
      </label>
      <p className="text-xs text-earth/50">At least 10 characters. A short sentence is easy to remember and hard to guess.</p>
      {state?.error && (
        <p role="alert" className="text-sm text-clay">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="rounded-full bg-earth px-6 py-3 text-sm text-sand transition-colors hover:bg-clay disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save password"}
      </button>
    </form>
  );
}