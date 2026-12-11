"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const field =
  "mt-2 w-full border-b border-sand/25 bg-transparent py-3 text-lg text-sand caret-clay outline-none transition-colors focus:border-clay autofill:shadow-[inset_0_0_0_1000px_#2b1b17] autofill:[-webkit-text-fill-color:#f5f1e8]";

export default function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);

  return (
    <form action={action} className="mt-10 space-y-6">
      <label className="block">
        <span className="eyebrow text-sand/60">Email</span>
        <input name="email" type="email" required autoComplete="username" className={field} />
      </label>
      <label className="block">
        <span className="eyebrow text-sand/60">Password</span>
        <input name="password" type="password" required autoComplete="current-password" className={field} />
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-clay">
          {state.error}
        </p>
      )}
      <button
        disabled={pending}
        className="mt-4 w-full rounded-full bg-clay py-4 text-sm font-medium text-sand transition-opacity disabled:opacity-60"
      >
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}