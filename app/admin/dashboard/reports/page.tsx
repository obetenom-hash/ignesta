import type { Metadata } from "next";
import { ReportsManager } from "@/app/admin/dashboard/reports/ReportsManager";

export const metadata: Metadata = { title: "Reports — Ignesta Admin" };

export default function AdminReportsPage() {
  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">Reports</h1>
      <p className="mt-2 text-sm text-off-black/60">
        Revenue, stylist performance, and customer activity — filter by period and
        export to CSV or PDF.
      </p>
      <ReportsManager />
    </div>
  );
}
