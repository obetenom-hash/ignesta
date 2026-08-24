import Image from "next/image";
import { Users } from "lucide-react";
import type { StylistLite } from "@/app/book/types";

export function StylistStep({
  stylists,
  selectedStylistId,
  onSelect,
}: {
  stylists: StylistLite[];
  selectedStylistId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="font-serif text-2xl text-black sm:text-3xl">
        Choose Your Stylist
      </h2>
      <p className="mt-2 text-sm text-off-black/60">
        Pick someone specific, or let us match you with the first available.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSelect("any")}
          className={`flex items-center gap-4 border p-5 text-left transition-colors ${
            selectedStylistId === "any"
              ? "border-black bg-black text-white"
              : "border-line bg-white hover:border-black"
          }`}
        >
          <span
            className={`flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full ${
              selectedStylistId === "any" ? "bg-white/10" : "bg-mist"
            }`}
          >
            <Users size={26} />
          </span>
          <span>
            <span className="block font-serif text-lg">Any Available</span>
            <span
              className={`mt-1 block text-sm ${
                selectedStylistId === "any" ? "text-white/80" : "text-off-black/70"
              }`}
            >
              We&apos;ll assign the first stylist free at your chosen time.
            </span>
          </span>
        </button>

        {stylists.map((stylist) => {
          const selected = stylist.id === selectedStylistId;
          return (
            <button
              key={stylist.id}
              type="button"
              onClick={() => onSelect(stylist.id)}
              className={`flex items-start gap-4 border p-5 text-left transition-colors ${
                selected
                  ? "border-black bg-black text-white"
                  : "border-line bg-white hover:border-black"
              }`}
            >
              <span className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-full">
                <Image
                  src={stylist.imageUrl}
                  alt={stylist.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </span>
              <span>
                <span className="block font-serif text-lg">{stylist.name}</span>
                <span
                  className={`mt-1 block text-sm leading-relaxed ${
                    selected ? "text-white/80" : "text-off-black/70"
                  }`}
                >
                  {stylist.bio}
                </span>
                <span
                  className={`mt-2 block text-xs ${
                    selected ? "text-white/60" : "text-off-black/50"
                  }`}
                >
                  {stylist.phone} &middot; {stylist.email}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
