"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type ProductInput = {
  name: string;
  description: string;
  category: string;
  ingredients: string;
  usageDirections: string;
  price: number;
  stock: number;
  imageUrl: string;
  isFeatured: boolean;
};

type ActionResult = { ok: true } | { ok: false; error: string };

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function validate(input: ProductInput): string | null {
  if (!input.name.trim()) return "Name is required.";
  if (!input.description.trim()) return "Description is required.";
  if (!input.category.trim()) return "Category is required.";
  if (!input.ingredients.trim()) return "Ingredients are required.";
  if (!input.imageUrl.trim()) return "Image URL is required.";
  if (!Number.isFinite(input.price) || input.price < 0)
    return "Price must be a non-negative number.";
  if (!Number.isInteger(input.stock) || input.stock < 0)
    return "Stock must be a non-negative whole number.";
  return null;
}

export async function createProduct(input: ProductInput): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  const baseSlug = slugify(input.name);
  let slug = baseSlug;
  let suffix = 1;
  while (await prisma.product.findUnique({ where: { slug } })) {
    suffix += 1;
    slug = `${baseSlug}-${suffix}`;
  }

  await prisma.product.create({
    data: {
      name: input.name.trim(),
      slug,
      description: input.description.trim(),
      category: input.category.trim(),
      ingredients: input.ingredients.trim(),
      usageDirections: input.usageDirections.trim(),
      price: input.price,
      stock: input.stock,
      imageUrl: input.imageUrl.trim(),
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/shop");
  return { ok: true };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  await prisma.product.delete({ where: { id } });
  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/shop");
  revalidatePath("/");
  return { ok: true };
}

export async function updateProduct(
  id: string,
  input: ProductInput
): Promise<ActionResult> {
  const error = validate(input);
  if (error) return { ok: false, error };

  await prisma.product.update({
    where: { id },
    data: {
      name: input.name.trim(),
      description: input.description.trim(),
      category: input.category.trim(),
      ingredients: input.ingredients.trim(),
      usageDirections: input.usageDirections.trim(),
      price: input.price,
      stock: input.stock,
      imageUrl: input.imageUrl.trim(),
      isFeatured: input.isFeatured,
    },
  });

  revalidatePath("/admin/dashboard/catalog");
  revalidatePath("/shop");
  return { ok: true };
}
