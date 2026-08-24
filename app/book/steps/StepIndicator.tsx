const STEPS = [
  "Service",
  "Stylist",
  "Date & Time",
  "Your Details",
  "Payment",
  "Confirmed",
];

export function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="mx-auto flex max-w-3xl items-center justify-between px-2">
      {STEPS.map((label, i) => {
        const index = i + 1;
        const active = index === step;
        const done = index < step;
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center gap-2">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium ${
                  done
                    ? "bg-black text-white"
                    : active
                      ? "border border-black text-black"
                      : "border border-line text-off-black/40"
                }`}
              >
                {index}
              </span>
              <span
                className={`hidden text-[11px] tracking-wide uppercase sm:block ${
                  active ? "text-black" : "text-off-black/40"
                }`}
              >
                {label}
              </span>
            </div>
            {index !== STEPS.length && (
              <div
                className={`mx-2 h-px flex-1 ${done ? "bg-black" : "bg-line"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
