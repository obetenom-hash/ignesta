"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ReviewInput = {
  clientName: string;
  reviewText: string;
  rating: number;
  clientImageUrl: string;
  isFeatured: boolean;
};

type ActionResult = { ok: true } | { ok: false; error: string };

function validate(input: ReviewInput): string | null {
  if (!input.clientName.trim()) return "Client name is required.";
  if (!input.reviewText.trim()) return "Review text is required.";
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5)
    return "Rating must be between 1 and 5.";
  return null;
}

export async function createReview(input: ReviewInput): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.review.create({
    data: {
      clientName: input.clientName.trim(),
      reviewText: input.reviewText.trim(),
      rating: input.rating,
      clientImageUrl: input.clientImageUrl.trim() || null,
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/reviews");
  revalidatePath("/");
  return { ok: true };
}

export async function updateReview(
  id: string,
  input: ReviewInput
): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.review.update({
    where: { id },
    data: {
      clientName: input.clientName.trim(),
      reviewText: input.reviewText.trim(),
      rating: input.rating,
      clientImageUrl: input.clientImageUrl.trim() || null,
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/reviews");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteReview(id: string): Promise<ActionResult> {
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/dashboard/reviews");
  revalidatePath("/");
  return { ok: true };
}
