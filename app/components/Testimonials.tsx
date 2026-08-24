"use client";

import { useRef } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";

type ReviewCard = {
  id: string;
  clientName: string;
  rating: number;
  reviewText: string;
  clientImageUrl: string | null;
};

export function Testimonials({ reviews }: { reviews: ReviewCard[] }) {
  const trackRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "prev" | "next") => {
    const track = trackRef.current;
    if (!track) return;
    const cardWidth = track.firstElementChild?.clientWidth ?? track.clientWidth;
    track.scrollBy({
      left: direction === "next" ? cardWidth + 24 : -(cardWidth + 24),
      behavior: "smooth",
    });
  };

  if (reviews.length === 0) return null;

  return (
    <section id="reviews" className="scroll-mt-20 bg-mist py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="flex items-end justify-between">
          <div className="mx-auto max-w-2xl text-center sm:mx-0 sm:text-left">
            <span className="text-xs tracking-[0.3em] text-off-black/50 uppercase">
              Reviews
            </span>
            <h2 className="mt-4 font-serif text-3xl text-black sm:text-4xl">
              Loved by Our Clients
            </h2>
          </div>

          {reviews.length > 3 && (
            <div className="hidden gap-2 sm:flex">
              <button
                type="button"
                onClick={() => scroll("prev")}
                aria-label="Previous reviews"
                className="flex h-10 w-10 items-center justify-center border border-line text-black hover:border-black"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scroll("next")}
                aria-label="Next reviews"
                className="flex h-10 w-10 items-center justify-center border border-line text-black hover:border-black"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>

        <div
          ref={trackRef}
          className="mt-16 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth pb-4"
        >
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex w-[85vw] flex-shrink-0 snap-start flex-col bg-white p-8 shadow-sm sm:w-[calc((100%-3rem)/3)]"
            >
              <div className="flex gap-1">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={16}
                    className={
                      i < review.rating
                        ? "fill-black text-black"
                        : "fill-transparent text-line"
                    }
                  />
                ))}
              </div>
              <blockquote className="mt-5 flex-1 text-base leading-relaxed text-off-black/85">
                &ldquo;{review.reviewText}&rdquo;
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                {review.clientImageUrl && (
                  <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full">
                    <Image
                      src={review.clientImageUrl}
                      alt={review.clientName}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </span>
                )}
                <span className="text-sm font-medium text-black">
                  {review.clientName}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
