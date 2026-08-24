"use client";

import { useCallback, useEffect, useState } from "react";
import { getBookingStatusBreakdown, type StatusBreakdown } from "@/app/actions/admin-reports";
import { RANGE_PRESETS, type RangePreset } from "@/lib/report-ranges";
import { PieChart } from "@/app/admin/dashboard/components/PieChart";

const STATUS_COLORS: Record<string, string> = {
  PENDING: "#a3a3a3",
  CONFIRMED: "#404040",
  COMPLETED: "#000000",
  CANCELLED: "#dc2626",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Declined",
};

const REFRESH_INTERVAL_MS = 30_000;

export function BookingStatusChart() {
  const [preset, setPreset] = useState<RangePreset>("month");
  const [data, setData] = useState<StatusBreakdown[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async (p: RangePreset) => {
    const result = await getBookingStatusBreakdown({ kind: "preset", preset: p });
    setData(result);
    setLoading(false);
  }, []);

  useEffect(() => {
    setLoading(true);
    refresh(preset);
    const interval = setInterval(() => refresh(preset), REFRESH_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [preset, refresh]);

  const total = data.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <span className="text-xs tracking-wide text-off-black/50 uppercase">
          Booking Status
        </span>
        <div className="flex gap-1.5">
          {RANGE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => setPreset(p.key)}
              className={`px-3 py-1.5 text-xs tracking-wide uppercase transition-colors ${
                preset === p.key
                  ? "bg-black text-white"
                  : "border border-line text-off-black/60 hover:border-black"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-col items-center gap-8 sm:flex-row sm:items-center">
        <div className="flex-shrink-0">
          <PieChart
            size={180}
            data={data.map((d) => ({
              label: d.status,
              value: d.count,
              color: STATUS_COLORS[d.status],
            }))}
          />
        </div>

        <div className="flex-1 space-y-3">
          {data.map((d) => (
            <div key={d.status} className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_COLORS[d.status] }}
                />
                <span className="text-black">{STATUS_LABELS[d.status]}</span>
              </span>
              <span className="text-off-black/60">
                {d.count}
                {total > 0 && (
                  <span className="ml-1 text-xs text-off-black/40">
                    ({((d.count / total) * 100).toFixed(0)}%)
                  </span>
                )}
              </span>
            </div>
          ))}
          {!loading && total === 0 && (
            <p className="text-sm text-off-black/50">No bookings in this period.</p>
          )}
        </div>
      </div>
    </div>
  );
}
