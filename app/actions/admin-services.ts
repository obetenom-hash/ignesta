"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ServiceInput = {
  name: string;
  description: string;
  category: string;
  durationMinutes: number;
  price: number;
  imageUrl: string;
  isFeatured: boolean;
};

type ActionResult = { ok: true } | { ok: false; error: string };

function validate(input: ServiceInput): string | null {
  if (!input.name.trim()) return "Name is required.";
  if (!input.description.trim()) return "Description is required.";
  if (!input.category.trim()) return "Category is required.";
  if (!Number.isFinite(input.durationMinutes) || input.durationMinutes <= 0)
    return "Duration must be a positive number.";
  if (!Number.isFinite(input.price) || input.price < 0)
    return "Price must be a non-negative number.";
  return null;
}

export async function createService(input: ServiceInput): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.service.create({
    data: {
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim(),
      durationMinutes: input.durationMinutes,
      price: input.price,
      imageUrl: input.imageUrl.trim() || null,
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/");
  revalidatePath("/book");
  return { ok: true };
}

export async function deleteService(id: string): Promise<ActionResult> {
  const bookingCount = await prisma.booking.count({ where: { serviceId: id } });
  if (bookingCount > 0) {
    return {
      ok: false,
      error: `This service has ${bookingCount} booking(s) on record and can't be deleted.`,
    };
  }

  await prisma.service.delete({ where: { id } });
  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/");
  revalidatePath("/book");
  return { ok: true };
}

export async function updateService(
  id: string,
  input: ServiceInput
): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.service.update({
    where: { id },
    data: {
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim(),
      durationMinutes: input.durationMinutes,
      price: input.price,
      imageUrl: input.imageUrl.trim() || null,
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/");
  revalidatePath("/book");
  return { ok: true };
}
