import { ContactForm } from "@/app/components/ContactForm";
import {
  SALON_ADDRESS as ADDRESS,
  SALON_PHONE as PHONE,
  SALON_EMAIL as EMAIL,
} from "@/lib/business-info";
import type { HoursDisplayRow } from "@/lib/business-hours-db";

const MAPS_EMBED_SRC =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3941.265846591484!2d7.074653872754218!3d8.947632767366112!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x104e873096b40dc1%3A0x886ef647ac63058e!2sIgnesta%20Natural%20Hair%20Salon!5e0!3m2!1sen!2sng!4v1787200922217!5m2!1sen!2sng";

export function Contact({ hours }: { hours: HoursDisplayRow[] }) {
  return (
    <section id="contact" className="scroll-mt-20 bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center">
          <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
            Visit Us
          </span>
          <h2 className="mt-4 font-serif text-3xl text-black sm:text-4xl">
            Contact &amp; Location
          </h2>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-14 lg:grid-cols-2">
          <div>
            <dl className="space-y-6 text-sm">
              <div>
                <dt className="text-xs tracking-wide text-off-black/50 uppercase">
                  Address
                </dt>
                <dd className="mt-2 max-w-md leading-relaxed text-black">{ADDRESS}</dd>
              </div>
              <div>
                <dt className="text-xs tracking-wide text-off-black/50 uppercase">
                  Phone
                </dt>
                <dd className="mt-2">
                  <a href={`tel:${PHONE.replace(/\s+/g, "")}`} className="text-black">
                    {PHONE}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-wide text-off-black/50 uppercase">
                  Email
                </dt>
                <dd className="mt-2">
                  <a href={`mailto:${EMAIL}`} className="text-black">
                    {EMAIL}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-wide text-off-black/50 uppercase">
                  Opening Hours
                </dt>
                <dd className="mt-2">
                  <table className="w-full max-w-sm text-sm">
                    <tbody>
                      {hours.map((row) => (
                        <tr key={row.day} className="border-b border-line last:border-0">
                          <td className="py-2 pr-4 text-off-black/70">{row.day}</td>
                          <td className="py-2 text-right text-black">{row.hours}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </dd>
              </div>
            </dl>

            <ContactForm />
          </div>

          <div className="relative aspect-[4/3] w-full overflow-hidden bg-mist lg:aspect-auto lg:h-full lg:min-h-[520px]">
            <iframe
              src={MAPS_EMBED_SRC}
              title="Ignesta Natural Hair Salon location"
              className="absolute inset-0 h-full w-full border-0"
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
