import type { Metadata } from "next";
import { LoginForm } from "@/app/admin/login/LoginForm";

export const metadata: Metadata = {
  title: "Admin Login — Ignesta",
};

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-mist px-6">
      <div className="w-full max-w-sm bg-white p-8 sm:p-10">
        <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
          Ignesta
        </span>
        <h1 className="mt-3 font-serif text-2xl text-black">Admin Login</h1>
        <p className="mt-2 text-sm text-off-black/60">
          Sign in to manage bookings, orders, and content.
        </p>
        <LoginForm />
      </div>
    </div>
  );
}
