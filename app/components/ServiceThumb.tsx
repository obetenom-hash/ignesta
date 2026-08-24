import Image from "next/image";
import { Scissors } from "lucide-react";

export function ServiceThumb({
  imageUrl,
  alt,
  sizes,
  className = "",
}: {
  imageUrl: string | null;
  alt: string;
  sizes: string;
  className?: string;
}) {
  if (!imageUrl) {
    return (
      <div className={`flex items-center justify-center bg-mist ${className}`}>
        <Scissors size={28} className="text-off-black/25" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-mist ${className}`}>
      <Image
        src={imageUrl}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
    </div>
  );
}
