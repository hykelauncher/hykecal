"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <form
        action={formAction}
        className="flex w-full max-w-sm flex-col gap-3 rounded-xl border border-line p-6"
      >
        <h1 className="text-lg font-semibold">HykeCal</h1>
        <label className="text-sm font-medium" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoFocus
          className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="mt-2 rounded-full bg-accent px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {pending ? "Signing in…" : "Sign in"}
        </button>
        {state.error ? (
          <p className="text-sm text-red-500">{state.error}</p>
        ) : null}
      </form>
    </main>
  );
}
