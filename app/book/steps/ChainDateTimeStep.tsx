"use client";

import { useEffect, useState } from "react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isBefore,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  getChainAvailableSlots,
  getChainMonthAvailability,
  type ChainItemInput,
} from "@/app/actions/booking";

const WEEKDAY_LABELS = ["S", "M", "T", "W", "T", "F", "S"];

export function ChainDateTimeStep({
  items,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
}: {
  items: ChainItemInput[];
  selectedDate: string | null;
  selectedTime: string | null;
  onSelectDate: (date: string) => void;
  onSelectTime: (time: string) => void;
}) {
  const [visibleMonth, setVisibleMonth] = useState(() => startOfMonth(new Date()));
  const [availableDates, setAvailableDates] = useState<Set<string>>(new Set());
  const [loadingDates, setLoadingDates] = useState(true);
  const [slots, setSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const today = startOfDay(new Date());
  const itemsKey = JSON.stringify(items);

  useEffect(() => {
    let cancelled = false;
    setLoadingDates(true);
    getChainMonthAvailability(
      items,
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1
    ).then((dates) => {
      if (!cancelled) {
        setAvailableDates(new Set(dates));
        setLoadingDates(false);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, visibleMonth]);

  useEffect(() => {
    if (!selectedDate) {
      setSlots([]);
      return;
    }
    let cancelled = false;
    setLoadingSlots(true);
    getChainAvailableSlots(items, selectedDate).then((result) => {
      if (!cancelled) {
        setSlots(result);
        setLoadingSlots(false);
      }
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, selectedDate]);

  const monthStart = startOfMonth(visibleMonth);
  const monthEnd = endOfMonth(visibleMonth);
  const gridStart = startOfWeek(monthStart);
  const gridEnd = endOfWeek(monthEnd);
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });

  const canGoPrevious = isBefore(startOfMonth(today), monthStart);

  return (
    <div>
      <h2 className="font-serif text-2xl text-black sm:text-3xl">
        Pick a Date &amp; Start Time
      </h2>
      <p className="mt-2 text-sm text-off-black/60">
        Choose one start time — your services will run back-to-back from
        there. Dates and times already fully booked won&apos;t be selectable.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Previous month"
              disabled={!canGoPrevious}
              onClick={() => setVisibleMonth((m) => subMonths(m, 1))}
              className="rounded-full p-2 text-black transition-colors hover:bg-mist disabled:opacity-30"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-medium tracking-wide text-black">
              {format(visibleMonth, "MMMM yyyy")}
            </span>
            <button
              type="button"
              aria-label="Next month"
              onClick={() => setVisibleMonth((m) => addMonths(m, 1))}
              className="rounded-full p-2 text-black transition-colors hover:bg-mist"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-off-black/50">
            {WEEKDAY_LABELS.map((label, i) => (
              <div key={i} className="py-1">
                {label}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {days.map((day) => {
              const dateISO = format(day, "yyyy-MM-dd");
              const inMonth = isSameMonth(day, visibleMonth);
              const isPast = isBefore(day, today);
              const isAvailable = inMonth && !isPast && availableDates.has(dateISO);
              const isSelected = selectedDate === dateISO;

              return (
                <button
                  key={dateISO}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => onSelectDate(dateISO)}
                  className={`aspect-square text-sm transition-colors ${
                    !inMonth
                      ? "text-off-black/20"
                      : isSelected
                        ? "bg-black text-white"
                        : isAvailable
                          ? "bg-mist text-black hover:bg-line"
                          : "text-off-black/25"
                  }`}
                >
                  {format(day, "d")}
                </button>
              );
            })}
          </div>
          {loadingDates && (
            <p className="mt-3 text-xs text-off-black/40">Loading availability&hellip;</p>
          )}
          {!loadingDates && availableDates.size === 0 && (
            <p className="mt-3 text-xs text-off-black/50">
              No availability this month for this combination of services —
              try next month.
            </p>
          )}
        </div>

        <div>
          <span className="text-xs tracking-wide text-off-black/50 uppercase">
            {selectedDate
              ? format(new Date(`${selectedDate}T00:00:00`), "EEEE, MMMM d")
              : "Select a date"}
          </span>

          {selectedDate && (
            <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {loadingSlots && (
                <p className="col-span-full text-sm text-off-black/40">
                  Loading times&hellip;
                </p>
              )}
              {!loadingSlots && slots.length === 0 && (
                <p className="col-span-full text-sm text-off-black/50">
                  Fully booked on this date — try another highlighted date.
                </p>
              )}
              {!loadingSlots &&
                slots.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => onSelectTime(slot)}
                    className={`border py-2.5 text-sm transition-colors ${
                      selectedTime === slot
                        ? "border-black bg-black text-white"
                        : "border-line text-black hover:border-black"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
