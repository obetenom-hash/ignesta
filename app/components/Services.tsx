import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/format";
import { ServiceThumb } from "@/app/components/ServiceThumb";

type ServiceCard = {
  id: string;
  name: string;
  description: string;
  durationMinutes: number;
  price: number;
  category: string;
  imageUrl: string | null;
};

export function Services({ services }: { services: ServiceCard[] }) {
  return (
    <section id="services" className="scroll-mt-20 bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
            Services
          </span>
          <h2 className="mt-4 font-serif text-3xl text-black sm:text-4xl">
            Signature Treatments
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-px overflow-hidden bg-line sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service) => (
            <div key={service.id} className="group flex flex-col bg-white">
              <ServiceThumb
                imageUrl={service.imageUrl}
                alt={service.name}
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                className="aspect-[4/3] w-full"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="text-[11px] tracking-[0.25em] text-off-black/45 uppercase">
                  {service.category}
                </span>
                <h3 className="mt-2 font-serif text-lg text-black">
                  {service.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-off-black/70">
                  {service.description}
                </p>
                <div className="mt-5 flex items-baseline justify-between text-sm">
                  <span className="font-medium text-black">
                    {formatPrice(service.price)}
                  </span>
                  <span className="text-off-black/50">
                    {formatDuration(service.durationMinutes)}
                  </span>
                </div>
                <Link
                  href={`/book?serviceId=${service.id}`}
                  className="mt-5 inline-flex items-center justify-center border border-black px-5 py-2.5 text-xs font-medium tracking-wide text-black transition-colors hover:bg-black hover:text-white"
                >
                  Book This Service
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
