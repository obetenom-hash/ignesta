"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, FileText } from "lucide-react";
import { downloadCSV, downloadTablePDF } from "@/lib/export";
import { formatPrice } from "@/lib/format";
import { RANGE_PRESETS, type RangePreset } from "@/lib/report-ranges";
import {
  getRevenueReport,
  getStylistReport,
  getCustomerReport,
  type RevenueReport,
  type StylistReportRow,
  type CustomerReportRow,
  type ReportRange,
} from "@/app/actions/admin-reports";

type Tab = "revenue" | "stylists" | "customers";

export function ReportsManager() {
  const [tab, setTab] = useState<Tab>("revenue");
  const [preset, setPreset] = useState<RangePreset | null>("month");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [loading, setLoading] = useState(true);

  const [revenue, setRevenue] = useState<RevenueReport | null>(null);
  const [stylists, setStylists] = useState<StylistReportRow[]>([]);
  const [customers, setCustomers] = useState<CustomerReportRow[]>([]);

  const range: ReportRange = useMemo(() => {
    if (preset) return { kind: "preset", preset };
    if (customFrom && customTo) return { kind: "custom", from: customFrom, to: customTo };
    return { kind: "preset", preset: "all" };
  }, [preset, customFrom, customTo]);

  const rangeLabel = useMemo(() => {
    if (preset) return RANGE_PRESETS.find((p) => p.key === preset)?.label ?? "";
    if (customFrom && customTo) return `${customFrom} to ${customTo}`;
    return "All Time";
  }, [preset, customFrom, customTo]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      getRevenueReport(range),
      getStylistReport(range),
      getCustomerReport(range),
    ]).then(([r, s, c]) => {
      if (cancelled) return;
      setRevenue(r);
      setStylists(s);
      setCustomers(c);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(range)]);

  const selectPreset = (p: RangePreset) => {
    setPreset(p);
    setCustomFrom("");
    setCustomTo("");
  };

  const handleCustomChange = (field: "from" | "to", value: string) => {
    setPreset(null);
    if (field === "from") setCustomFrom(value);
    else setCustomTo(value);
  };

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex gap-1.5">
          {RANGE_PRESETS.map((p) => (
            <button
              key={p.key}
              type="button"
              onClick={() => selectPreset(p.key)}
              className={`px-3 py-2 text-xs font-medium tracking-wide uppercase transition-colors ${
                preset === p.key
                  ? "bg-black text-white"
                  : "border border-line text-off-black/60 hover:border-black"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            From
          </label>
          <input
            type="date"
            value={customFrom}
            onChange={(e) => handleCustomChange("from", e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          />
        </div>
        <div>
          <label className="block text-xs tracking-wide text-off-black/60 uppercase">
            To
          </label>
          <input
            type="date"
            value={customTo}
            onChange={(e) => handleCustomChange("to", e.target.value)}
            className="mt-2 border border-line bg-white px-3 py-2 text-sm text-black outline-none focus:border-black"
          />
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        {(["revenue", "stylists", "customers"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-xs font-medium tracking-wide uppercase ${
              tab === t ? "bg-black text-white" : "border border-line text-black"
            }`}
          >
            {t === "revenue" ? "Revenue" : t === "stylists" ? "Stylist Performance" : "Customers"}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-off-black/50">Loading report&hellip;</p>
      ) : (
        <>
          {tab === "revenue" && revenue && (
            <RevenueTab revenue={revenue} rangeLabel={rangeLabel} />
          )}
          {tab === "stylists" && (
            <StylistsTab rows={stylists} rangeLabel={rangeLabel} />
          )}
          {tab === "customers" && (
            <CustomersTab rows={customers} rangeLabel={rangeLabel} />
          )}
        </>
      )}
    </div>
  );
}

function RevenueTab({
  revenue,
  rangeLabel,
}: {
  revenue: RevenueReport;
  rangeLabel: string;
}) {
  const cards = [
    { label: "Total Revenue", value: formatPrice(revenue.totalRevenue) },
    { label: "Booking Revenue", value: formatPrice(revenue.bookingRevenue) },
    { label: "Product Revenue", value: formatPrice(revenue.productRevenue) },
    { label: "Completed Bookings", value: revenue.completedBookings.toLocaleString() },
    { label: "Revenue-Generating Orders", value: revenue.revenueOrders.toLocaleString() },
  ];

  const handleExportCSV = () => {
    downloadCSV("ignesta-revenue-report.csv", [
      {
        Period: rangeLabel,
        "Total Revenue": revenue.totalRevenue,
        "Booking Revenue": revenue.bookingRevenue,
        "Product Revenue": revenue.productRevenue,
        "Completed Bookings": revenue.completedBookings,
        "Revenue Orders": revenue.revenueOrders,
      },
    ]);
  };

  const handleExportPDF = () => {
    downloadTablePDF(
      "ignesta-revenue-report.pdf",
      `Ignesta — Revenue Report (${rangeLabel})`,
      ["Metric", "Value"],
      cards.map((c) => [c.label, c.value])
    );
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <span className="text-xs tracking-wide text-off-black/50 uppercase">
          {rangeLabel}
        </span>
        <ExportButtons onCSV={handleExportCSV} onPDF={handleExportPDF} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="bg-white p-6">
            <span className="text-xs tracking-wide text-off-black/50 uppercase">
              {c.label}
            </span>
            <p className="mt-2 font-serif text-2xl text-black">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StylistsTab({
  rows,
  rangeLabel,
}: {
  rows: StylistReportRow[];
  rangeLabel: string;
}) {
  const handleExportCSV = () => {
    downloadCSV(
      "ignesta-stylist-report.csv",
      rows.map((r) => ({
        Stylist: r.name,
        "Completed Bookings": r.completedCount,
        "Completed Revenue": r.completedRevenue,
        Confirmed: r.confirmedCount,
        Pending: r.pendingCount,
        Cancelled: r.cancelledCount,
      }))
    );
  };

  const handleExportPDF = () => {
    downloadTablePDF(
      "ignesta-stylist-report.pdf",
      `Ignesta — Stylist Performance (${rangeLabel})`,
      ["Stylist", "Completed", "Completed Revenue", "Confirmed", "Pending", "Cancelled"],
      rows.map((r) => [
        r.name,
        r.completedCount,
        formatPrice(r.completedRevenue),
        r.confirmedCount,
        r.pendingCount,
        r.cancelledCount,
      ])
    );
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <span className="text-xs tracking-wide text-off-black/50 uppercase">
          {rangeLabel}
        </span>
        <ExportButtons onCSV={handleExportCSV} onPDF={handleExportPDF} />
      </div>

      <div className="mt-4 overflow-x-auto bg-white">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-off-black/50 uppercase">
              <th className="px-5 py-3 font-medium">Stylist</th>
              <th className="px-5 py-3 font-medium">Completed</th>
              <th className="px-5 py-3 font-medium">Completed Revenue</th>
              <th className="px-5 py-3 font-medium">Confirmed</th>
              <th className="px-5 py-3 font-medium">Pending</th>
              <th className="px-5 py-3 font-medium">Cancelled</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.stylistId} className="border-b border-line last:border-0">
                <td className="px-5 py-4 text-black">{r.name}</td>
                <td className="px-5 py-4 text-black">{r.completedCount}</td>
                <td className="px-5 py-4 text-black">{formatPrice(r.completedRevenue)}</td>
                <td className="px-5 py-4 text-off-black/70">{r.confirmedCount}</td>
                <td className="px-5 py-4 text-off-black/70">{r.pendingCount}</td>
                <td className="px-5 py-4 text-off-black/70">{r.cancelledCount}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-5 py-10 text-center text-off-black/50">
                  No stylist activity in this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function CustomersTab({
  rows,
  rangeLabel,
}: {
  rows: CustomerReportRow[];
  rangeLabel: string;
}) {
  const handleExportCSV = () => {
    downloadCSV(
      "ignesta-customer-report.csv",
      rows.map((r) => ({
        Customer: r.name,
        Email: r.email,
        Phone: r.phone ?? "",
        Bookings: r.bookingsCount,
        Orders: r.ordersCount,
        "Total Spend": r.totalSpend,
        "Last Activity": r.lastActivity ? r.lastActivity.slice(0, 10) : "",
      }))
    );
  };

  const handleExportPDF = () => {
    downloadTablePDF(
      "ignesta-customer-report.pdf",
      `Ignesta — Customer Report (${rangeLabel})`,
      ["Customer", "Email", "Bookings", "Orders", "Total Spend", "Last Activity"],
      rows.map((r) => [
        r.name,
        r.email,
        r.bookingsCount,
        r.ordersCount,
        formatPrice(r.totalSpend),
        r.lastActivity ? r.lastActivity.slice(0, 10) : "—",
      ])
    );
  };

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between">
        <span className="text-xs tracking-wide text-off-black/50 uppercase">
          {rangeLabel}
        </span>
        <ExportButtons onCSV={handleExportCSV} onPDF={handleExportPDF} />
      </div>

      <div className="mt-4 overflow-x-auto bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs tracking-wide text-off-black/50 uppercase">
              <th className="px-5 py-3 font-medium">Customer</th>
              <th className="px-5 py-3 font-medium">Bookings</th>
              <th className="px-5 py-3 font-medium">Orders</th>
              <th className="px-5 py-3 font-medium">Total Spend</th>
              <th className="px-5 py-3 font-medium">Last Activity</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.customerId} className="border-b border-line last:border-0">
                <td className="px-5 py-4">
                  <span className="block text-black">{r.name}</span>
                  <span className="text-xs text-off-black/50">{r.email}</span>
                </td>
                <td className="px-5 py-4 text-black">{r.bookingsCount}</td>
                <td className="px-5 py-4 text-black">{r.ordersCount}</td>
                <td className="px-5 py-4 text-black">{formatPrice(r.totalSpend)}</td>
                <td className="px-5 py-4 text-off-black/70">
                  {r.lastActivity ? r.lastActivity.slice(0, 10) : "—"}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-5 py-10 text-center text-off-black/50">
                  No customer activity in this period.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ExportButtons({ onCSV, onPDF }: { onCSV: () => void; onPDF: () => void }) {
  return (
    <div className="flex gap-3">
      <button
        type="button"
        onClick={onCSV}
        className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
      >
        <Download size={14} />
        CSV
      </button>
      <button
        type="button"
        onClick={onPDF}
        className="flex items-center gap-2 border border-black px-4 py-2.5 text-xs font-medium tracking-wide text-black uppercase hover:bg-black hover:text-white"
      >
        <FileText size={14} />
        PDF
      </button>
    </div>
  );
}
