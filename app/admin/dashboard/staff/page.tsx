import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { StaffManager } from "@/app/admin/dashboard/staff/StaffManager";

export const metadata: Metadata = { title: "Staff — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminStaffPage() {
  const [stylists, services] = await Promise.all([
    prisma.stylist.findMany({
      include: { services: true },
      orderBy: { name: "asc" },
    }),
    prisma.service.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        Staff &amp; Stylists
      </h1>
      <StaffManager
        stylists={stylists.map((s) => ({
          id: s.id,
          name: s.name,
          bio: s.bio,
          imageUrl: s.imageUrl,
          phone: s.phone,
          email: s.email,
          isActive: s.isActive,
          serviceIds: s.services.map((sv) => sv.id),
        }))}
        services={services.map((s) => ({ id: s.id, name: s.name }))}
      />
    </div>
  );
}
