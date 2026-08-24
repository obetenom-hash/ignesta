"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { formatDuration, formatPrice } from "@/lib/format";
import { ServiceThumb } from "@/app/components/ServiceThumb";
import type { ServiceWithStylists } from "@/app/book/types";

export function ServiceStep({
  services,
  selectedServiceIds,
  onToggle,
}: {
  services: ServiceWithStylists[];
  selectedServiceIds: string[];
  onToggle: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(services.map((s) => s.category))).sort()],
    [services]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCategory = category === "All" || s.category === category;
      const matchesQuery = !q || s.name.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [services, query, category]);

  return (
    <div>
      <h2 className="font-serif text-2xl text-black sm:text-3xl">
        Select Your Services
      </h2>
      <p className="mt-2 text-sm text-off-black/60">
        Choose one or more treatments — tick the box on each you&apos;d like to
        book.
      </p>

      <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-xs">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-off-black/40"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search services…"
            className="w-full border border-line bg-white py-2.5 pr-3 pl-9 text-base text-black outline-none focus:border-black sm:text-sm"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border border-line bg-white px-3 py-2.5 text-sm text-black outline-none focus:border-black sm:w-auto"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-6 max-h-[520px] overflow-y-auto pr-1">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {filtered.map((service) => {
            const selected = selectedServiceIds.includes(service.id);
            return (
              <label
                key={service.id}
                className={`group flex cursor-pointer items-center gap-4 border p-4 text-left transition-colors ${
                  selected
                    ? "border-black bg-black text-white"
                    : "border-line bg-white hover:border-black"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selected}
                  onChange={() => onToggle(service.id)}
                  className="sr-only"
                />
                <ServiceThumb
                  imageUrl={service.imageUrl}
                  alt={service.name}
                  sizes="80px"
                  className="h-20 w-20 flex-shrink-0"
                />
                <span className="flex-1">
                  <span
                    className={`block text-[11px] tracking-[0.2em] uppercase ${
                      selected ? "text-white/60" : "text-off-black/45"
                    }`}
                  >
                    {service.category}
                  </span>
                  <span className="mt-1 block font-serif text-lg">
                    {service.name}
                  </span>
                  <span
                    className={`mt-1 flex items-center gap-3 text-sm ${
                      selected ? "text-white/80" : "text-off-black/70"
                    }`}
                  >
                    <span>{formatPrice(service.price)}</span>
                    <span>&middot;</span>
                    <span>{formatDuration(service.durationMinutes)}</span>
                  </span>
                </span>
                <span
                  className={`flex h-5 w-5 flex-shrink-0 items-center justify-center border text-xs ${
                    selected
                      ? "border-white bg-white text-black"
                      : "border-line text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
              </label>
            );
          })}
          {filtered.length === 0 && (
            <p className="col-span-full py-10 text-center text-sm text-off-black/50">
              No services match your search.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
