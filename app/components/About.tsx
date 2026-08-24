import Image from "next/image";

export function About() {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-14 px-6 lg:grid-cols-2 lg:px-10">
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-mist">
          <Image
            src="/media/minimalist-hair-salon-interior.jpeg"
            alt="Inside the Ignesta Natural Hair Salon"
            fill
            sizes="(min-width: 1024px) 40vw, 90vw"
            className="object-cover"
          />
        </div>

        <div>
          <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
            Our Philosophy
          </span>
          <h2 className="mt-4 font-serif text-3xl leading-snug text-black sm:text-4xl">
            Chemical-free care, for hair that truly thrives
          </h2>
          <div className="mt-6 space-y-5 text-base leading-relaxed text-off-black/80">
            <p>
              Welcome! We are a natural hair salon passionate about healthy
              hair, clean parts, and styles that last.
            </p>
            <p>
              Our services are offered by both appointments and walk-ins, but
              we prioritize appointments so we can give each client the time
              and care they deserve. From protective styling to natural hair
              maintenance, your hair health is always our priority.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
