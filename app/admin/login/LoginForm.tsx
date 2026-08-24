"use client";

import { useActionState } from "react";
import { login, type LoginState } from "@/app/actions/admin-auth";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <div>
        <label htmlFor="email" className="text-xs tracking-wide text-off-black/60 uppercase">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="username"
          className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
        />
      </div>

      <div>
        <label htmlFor="password" className="text-xs tracking-wide text-off-black/60 uppercase">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
        />
      </div>

      {state.error && <p className="text-sm text-red-600">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:opacity-60"
      >
        {pending ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
