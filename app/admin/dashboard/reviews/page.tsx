import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ReviewsManager } from "@/app/admin/dashboard/reviews/ReviewsManager";

export const metadata: Metadata = { title: "Reviews — Ignesta Admin" };
export const revalidate = 0;

export default async function AdminReviewsPage() {
  const reviews = await prisma.review.findMany({ orderBy: { createdAt: "desc" } });

  return (
    <div>
      <h1 className="font-serif text-2xl text-black sm:text-3xl">
        Customer Reviews
      </h1>
      <ReviewsManager
        reviews={reviews.map((r) => ({
          id: r.id,
          clientName: r.clientName,
          reviewText: r.reviewText,
          rating: r.rating,
          clientImageUrl: r.clientImageUrl,
          isFeatured: r.isFeatured,
        }))}
      />
    </div>
  );
}
