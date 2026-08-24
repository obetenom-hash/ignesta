import Link from "next/link";
import { cookies } from "next/headers";
import { LogOut } from "lucide-react";
import { ADMIN_COOKIE_NAME, verifyAdminToken } from "@/lib/auth";
import { logout } from "@/app/actions/admin-auth";
import { NAV_ITEMS } from "@/app/admin/dashboard/nav-items";
import { AdminMobileNav } from "@/app/admin/dashboard/components/AdminMobileNav";

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const session = token ? await verifyAdminToken(token) : null;

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="hidden w-64 flex-shrink-0 flex-col bg-black text-white lg:flex">
        <div className="px-6 py-6">
          <span className="font-serif text-lg tracking-[0.15em] uppercase">
            Ignesta
          </span>
          <span className="mt-1 block text-xs tracking-wide text-white/50 uppercase">
            Admin
          </span>
        </div>

        <nav className="flex-1 px-3">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-3 px-3 py-2.5 text-sm text-white/75 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 px-6 py-5">
          {session && (
            <p className="mb-3 truncate text-xs text-white/50">{session.email}</p>
          )}
          <form action={logout}>
            <button
              type="submit"
              className="flex items-center gap-2 text-sm text-white/75 hover:text-white"
            >
              <LogOut size={16} />
              Log Out
            </button>
          </form>
        </div>
      </aside>

      <div className="flex flex-1 flex-col">
        <AdminMobileNav logoutAction={logout} email={session?.email ?? null} />

        <main className="flex-1 px-6 py-10 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
