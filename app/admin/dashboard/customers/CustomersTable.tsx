"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { downloadCSV } from "@/lib/export";
import { formatPrice } from "@/lib/format";

type CustomerRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  createdAt: string;
  bookingCount: number;
  orderCount: number;
  totalSpent: number;
};

export function CustomersTable({ customers }: { customers: CustomerRow[] }) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone ?? "").toLowerCase().includes(q)
    );
  }, [customers, query]);

  const handleExportCSV = () => {
    downloadCSV(
      "ignesta-customers.csv",
      filtered.map((c) => ({
        Name: c.name,
        Email: c.email,
        Phone: c.phone ?? "",
        Bookings: c.bookingCount,
        Orders: c.orderCount,
        "Total Spent": c.totalSpent,
        "Customer Since": c.createdAt.slice(0, 10),
      }))
    );
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-off-black/40"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email, or phone…"
            className="w-full border border-line bg-white py-2.5 pr-3 pl-9 text-sm text-black outline-none focus:border-black"
          />
        </div>
        <button
          type="button"
          onClick={handleExportCSV}
          className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
        >
          <Download size={14} />
          CSV
        </button>
      </div>

      <div className="mt-6 overflow-x-auto bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-off-black/50 uppercase">
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Bookings</th>
              <th className="px-5 py-3 font-medium">Orders</th>
              <th className="px-5 py-3 font-medium">Total Spent</th>
              <th className="px-5 py-3 font-medium">Customer Since</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-line last:border-0">
                <td className="px-5 py-4">
                  <span className="block text-black">{c.name}</span>
                  <span className="text-xs text-off-black/50">{c.email}</span>
                  {c.phone && (
                    <span className="block text-xs text-off-black/50">{c.phone}</span>
                  )}
                </td>
                <td className="px-5 py-4 text-black">{c.bookingCount}</td>
                <td className="px-5 py-4 text-black">{c.orderCount}</td>
                <td className="px-5 py-4 text-black">{formatPrice(c.totalSpent)}</td>
                <td className="px-5 py-4 text-black">{c.createdAt.slice(0, 10)}</td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-off-black/50">
                  No customers match your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
