"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/app/admin/dashboard/nav-items";

export function AdminMobileNav({
  logoutAction,
  email,
}: {
  logoutAction: () => void;
  email: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="lg:hidden">
      <header className="flex items-center justify-between border-b border-line bg-white px-6 py-4">
        <span className="font-serif text-lg text-black">Ignesta Admin</span>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="text-black"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {open && (
        <div className="flex flex-col bg-black text-white">
          <nav className="flex-1 px-3 py-3">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 px-3 py-3 text-sm transition-colors ${
                    active ? "bg-white/10 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-white/10 px-6 py-5">
            {email && <p className="mb-3 truncate text-xs text-white/50">{email}</p>}
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex items-center gap-2 text-sm text-white/75 hover:text-white"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
