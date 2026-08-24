"use client";

import { useActionState } from "react";
import { submitContactInquiry, type ContactFormState } from "@/app/actions/contact";

const initialState: ContactFormState = { status: "idle" };

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactInquiry,
    initialState
  );

  return (
    <form action={formAction} className="mt-8 space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-xs tracking-wide text-off-black/60 uppercase">
            Name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
          />
        </div>
        <div>
          <label htmlFor="phone" className="text-xs tracking-wide text-off-black/60 uppercase">
            Phone (optional)
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
          />
        </div>
      </div>

      <div>
        <label htmlFor="email" className="text-xs tracking-wide text-off-black/60 uppercase">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
        />
      </div>

      <div>
        <label htmlFor="message" className="text-xs tracking-wide text-off-black/60 uppercase">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          required
          className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="inline-flex items-center justify-center bg-black px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-off-black disabled:opacity-60"
      >
        {pending ? "Sending..." : "Send Inquiry"}
      </button>

      {state.status !== "idle" && state.message && (
        <p
          role="status"
          className={`text-sm ${
            state.status === "success" ? "text-black" : "text-red-600"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
