import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { HoursEditor } from "@/app/admin/dashboard/hours/HoursEditor";

export const metadata: Metadata = { title: "Business Hours — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminHoursPage() {
  const rows = await prisma.businessHours.findMany({ orderBy: { dayOfWeek: "asc" } });

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        Business Hours
      </h1>
      <p className="mt-2 max-w-xl text-sm text-off-black/60">
        These hours control which dates and times customers can book, and are
        shown on the site&apos;s Contact section and footer.
      </p>
      <HoursEditor
        initialDays={rows.map((r) => ({
          dayOfWeek: r.dayOfWeek,
          isOpen: r.isOpen,
          openTime: r.openTime ?? "09:00",
          closeTime: r.closeTime ?? "18:00",
        }))}
      />
    </div>
  );
}
