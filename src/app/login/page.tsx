"use client";

import { useActionState } from "react";
import { Button, Input, Label } from "@/components/ui";
import { login } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, {});

  return (
    <main
      data-force-light
      className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_20%_10%,var(--accent-soft),transparent_45%),radial-gradient(circle_at_85%_85%,var(--accent-2-soft),transparent_40%)] p-6"
    >
      <form
        action={formAction}
        className="w-full max-w-sm rounded-card border border-line bg-surface p-8 shadow-lifted"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent font-display text-lg font-bold text-white">
            H
          </div>
          <h1 className="font-display text-xl font-bold">Welcome back</h1>
          <p className="mt-1 text-sm text-muted">Sign in to manage your bookings.</p>
        </div>

        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" autoFocus />

        <Button type="submit" disabled={pending} className="mt-4 w-full">
          {pending ? "Signing in…" : "Sign in"}
        </Button>

        {state.error ? (
          <p className="mt-3 text-center text-sm text-accent-2">{state.error}</p>
        ) : null}
      </form>
    </main>
  );
}
