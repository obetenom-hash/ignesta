"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateBusinessHours,
  type DayHoursInput,
} from "@/app/actions/admin-business-hours";

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export function HoursEditor({ initialDays }: { initialDays: DayHoursInput[] }) {
  const router = useRouter();
  const [days, setDays] = useState(initialDays);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const updateDay = (dayOfWeek: number, patch: Partial<DayHoursInput>) => {
    setDays((prev) =>
      prev.map((d) => (d.dayOfWeek === dayOfWeek ? { ...d, ...patch } : d))
    );
    setSaved(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await updateBusinessHours(days);
    setSaving(false);
    if (result.ok) {
      setSaved(true);
      router.refresh();
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="mt-8 max-w-2xl bg-white p-6">
      <table className="w-full text-sm">
        <tbody>
          {days
            .slice()
            .sort((a, b) => a.dayOfWeek - b.dayOfWeek)
            .map((day) => (
              <tr key={day.dayOfWeek} className="border-b border-line last:border-0">
                <td className="py-4 pr-4 font-medium text-black">
                  {DAY_NAMES[day.dayOfWeek]}
                </td>
                <td className="py-4 pr-4">
                  <label className="flex items-center gap-2 text-off-black/70">
                    <input
                      type="checkbox"
                      checked={day.isOpen}
                      onChange={(e) =>
                        updateDay(day.dayOfWeek, { isOpen: e.target.checked })
                      }
                      className="h-4 w-4 accent-black"
                    />
                    Open
                  </label>
                </td>
                <td className="py-4 pr-3">
                  <input
                    type="time"
                    value={day.openTime}
                    disabled={!day.isOpen}
                    onChange={(e) => updateDay(day.dayOfWeek, { openTime: e.target.value })}
                    className="border border-line bg-white px-2 py-1.5 text-sm text-black outline-none focus:border-black disabled:opacity-40"
                  />
                </td>
                <td className="py-4 text-off-black/50">to</td>
                <td className="py-4 pl-3">
                  <input
                    type="time"
                    value={day.closeTime}
                    disabled={!day.isOpen}
                    onChange={(e) => updateDay(day.dayOfWeek, { closeTime: e.target.value })}
                    className="border border-line bg-white px-2 py-1.5 text-sm text-black outline-none focus:border-black disabled:opacity-40"
                  />
                </td>
              </tr>
            ))}
        </tbody>
      </table>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {saved && !error && <p className="mt-4 text-sm text-black">Hours updated.</p>}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="mt-6 bg-black px-6 py-3 text-sm font-medium tracking-wide text-white hover:bg-off-black disabled:opacity-60"
      >
        {saving ? "Saving..." : "Save Hours"}
      </button>
    </div>
  );
}
