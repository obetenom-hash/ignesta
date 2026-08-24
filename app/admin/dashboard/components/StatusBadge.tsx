const STYLES: Record<string, string> = {
  PENDING: "border border-line text-off-black/70",
  CONFIRMED: "border border-black text-black",
  COMPLETED: "bg-black text-white",
  CANCELLED: "border border-line text-off-black/40 line-through",
  PAID: "border border-black text-black",
  SHIPPED: "border border-line text-off-black/70",
  DELIVERED: "bg-black text-white",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 text-[11px] font-medium tracking-wide uppercase ${
        STYLES[status] ?? "border border-line text-off-black/70"
      }`}
    >
      {status}
    </span>
  );
}
