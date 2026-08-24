"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type StylistInput = {
  name: string;
  bio: string;
  imageUrl: string;
  phone: string;
  email: string;
  serviceIds: string[];
};

type ActionResult = { ok: true } | { ok: false; error: string };

function validate(input: StylistInput): string | null {
  if (!input.name.trim()) return "Name is required.";
  if (!input.bio.trim()) return "Bio is required.";
  if (!input.imageUrl.trim()) return "Image URL is required.";
  if (!input.phone.trim()) return "Phone is required.";
  if (!input.email.trim()) return "Email is required.";
  return null;
}

export async function createStylist(input: StylistInput): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.stylist.create({
    data: {
      name: input.name.trim(),
      bio: input.bio.trim(),
      imageUrl: input.imageUrl.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      isActive: true,
      services: { connect: input.serviceIds.map((id) => ({ id })) },
    },
  });

  revalidatePath("/admin/dashboard/staff");
  revalidatePath("/book");
  revalidatePath("/");
  return { ok: true };
}

export async function updateStylist(
  id: string,
  input: StylistInput
): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.stylist.update({
    where: { id },
    data: {
      name: input.name.trim(),
      bio: input.bio.trim(),
      imageUrl: input.imageUrl.trim(),
      phone: input.phone.trim(),
      email: input.email.trim(),
      services: { set: input.serviceIds.map((sid) => ({ id: sid })) },
    },
  });

  revalidatePath("/admin/dashboard/staff");
  revalidatePath("/book");
  revalidatePath("/");
  return { ok: true };
}

export async function setStylistActive(
  id: string,
  isActive: boolean
): Promise<ActionResult> {
  await prisma.stylist.update({ where: { id }, data: { isActive } });
  revalidatePath("/admin/dashboard/staff");
  revalidatePath("/book");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteStylist(id: string): Promise<ActionResult> {
  const bookingCount = await prisma.booking.count({ where: { stylistId: id } });
  if (bookingCount > 0) {
    return {
      ok: false,
      error: `This stylist has ${bookingCount} booking(s) on record and can't be deleted — deactivate them instead.`,
    };
  }

  await prisma.stylist.delete({ where: { id } });
  revalidatePath("/admin/dashboard/staff");
  revalidatePath("/book");
  revalidatePath("/");
  return { ok: true };
}
