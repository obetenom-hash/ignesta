import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

// Kept under Vercel's ~4.5 MB serverless response limit, since /api/media/[id]
// streams the bytes back out of the database.
const MAX_BYTES = 4 * 1024 * 1024;

// Stores the image in the database (MediaAsset) and returns a URL served by
// /api/media/[id]. No filesystem writes, so this works on hosts with an
// ephemeral filesystem (Vercel).
export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Unsupported file type. Use JPEG, PNG, WebP, or GIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "File is too large. Maximum size is 4MB." },
      { status: 400 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const asset = await prisma.mediaAsset.create({
    data: { data: bytes, mimeType: file.type, size: bytes.length },
    select: { id: true },
  });

  return NextResponse.json({ url: `/api/media/${asset.id}` });
}
