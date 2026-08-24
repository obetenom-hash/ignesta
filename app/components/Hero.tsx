import Link from "next/link";

export function Hero() {
  return (
    <section className="relative flex h-screen min-h-[640px] w-full items-center justify-center overflow-hidden bg-black">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src="/media/woman-smiling-and-touching-hair.mp4"
        poster="/media/minimalist-hair-salon-interior.jpeg"
        autoPlay
        loop
        muted
        playsInline
      />
      <div className="absolute inset-0 bg-black/50" />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        <span className="mb-6 text-xs tracking-[0.35em] text-white/70 uppercase">
          Ignesta Natural Hair Salon
        </span>
        <h1 className="font-serif text-4xl leading-tight text-white sm:text-5xl md:text-6xl">
          Natural Hair, <em className="italic">Naturally</em> Beautiful
        </h1>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
          Chemical-free care, expert hands, and styles that last — crafted for
          the health of your natural hair.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row">
          <Link
            href="/book"
            className="inline-flex items-center justify-center bg-white px-8 py-3.5 text-sm font-medium tracking-wide text-black transition-colors hover:bg-mist"
          >
            Book Now
          </Link>
          <Link
            href="/shop"
            className="inline-flex items-center justify-center border border-white/70 px-8 py-3.5 text-sm font-medium tracking-wide text-white transition-colors hover:bg-white hover:text-black"
          >
            Check Our Products
          </Link>
        </div>
      </div>
    </section>
  );
}
