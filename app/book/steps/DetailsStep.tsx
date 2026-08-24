export type ClientDetails = {
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  notes: string;
};

export function DetailsStep({
  details,
  onChange,
}: {
  details: ClientDetails;
  onChange: (details: ClientDetails) => void;
}) {
  const update = (field: keyof ClientDetails, value: string) =>
    onChange({ ...details, [field]: value });

  return (
    <div>
      <h2 className="font-serif text-2xl text-black sm:text-3xl">
        Your Details
      </h2>
      <p className="mt-2 text-sm text-off-black/60">
        We&apos;ll use this to confirm your appointment.
      </p>

      <div className="mt-8 max-w-xl space-y-5">
        <div>
          <label htmlFor="clientName" className="text-xs tracking-wide text-off-black/60 uppercase">
            Full Name
          </label>
          <input
            id="clientName"
            type="text"
            required
            value={details.clientName}
            onChange={(e) => update("clientName", e.target.value)}
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="clientEmail" className="text-xs tracking-wide text-off-black/60 uppercase">
              Email
            </label>
            <input
              id="clientEmail"
              type="email"
              required
              value={details.clientEmail}
              onChange={(e) => update("clientEmail", e.target.value)}
              className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
            />
          </div>
          <div>
            <label htmlFor="clientPhone" className="text-xs tracking-wide text-off-black/60 uppercase">
              Phone Number
            </label>
            <input
              id="clientPhone"
              type="tel"
              required
              value={details.clientPhone}
              onChange={(e) => update("clientPhone", e.target.value)}
              className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
            />
          </div>
        </div>

        <div>
          <label htmlFor="notes" className="text-xs tracking-wide text-off-black/60 uppercase">
            Hair Notes / Allergies (optional)
          </label>
          <textarea
            id="notes"
            rows={4}
            value={details.notes}
            onChange={(e) => update("notes", e.target.value)}
            placeholder="Let us know about any allergies, sensitivities, or specific requests."
            className="mt-2 w-full border border-line bg-white px-4 py-3 text-sm text-black outline-none focus:border-black"
          />
        </div>
      </div>
    </div>
  );
}
