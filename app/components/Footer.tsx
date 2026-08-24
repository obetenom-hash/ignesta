import Link from "next/link";
import { getHoursDisplay } from "@/lib/business-hours-db";

const SOCIALS = [
  { label: "Instagram", handle: "@ignestastores", href: "https://instagram.com/ignestastores" },
  { label: "TikTok", handle: "@_ignesta", href: "https://tiktok.com/@_ignesta" },
  { label: "YouTube", handle: "@ignestacommunity", href: "https://youtube.com/@ignestacommunity" },
];

export async function Footer() {
  const year = new Date().getFullYear();
  const hours = await getHoursDisplay();

  return (
    <footer className="bg-black py-16 text-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-3">
          <div>
            <span className="font-serif text-lg tracking-[0.15em] uppercase">
              Ignesta
            </span>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              Natural hair care rooted in health, craft, and honest
              ingredients.
            </p>
          </div>

          <div>
            <span className="text-xs tracking-[0.3em] text-white/40 uppercase">
              Hours
            </span>
            <ul className="mt-4 space-y-1 text-sm text-white/70">
              {hours.map((row) => (
                <li key={row.day}>
                  {row.day.slice(0, 3)}: {row.hours}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <span className="text-xs tracking-[0.3em] text-white/40 uppercase">
              Follow
            </span>
            <ul className="mt-4 space-y-1 text-sm">
              {SOCIALS.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white/70 transition-colors hover:text-white"
                  >
                    {social.label} — {social.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-white/50 sm:flex-row">
          <span>
            &copy; {year} Ignesta Natural Hair Salon. All rights reserved.
          </span>
          <Link href="/admin/login" className="text-white/50 hover:text-white">
            Admin Login
          </Link>
        </div>
      </div>
    </footer>
  );
}
