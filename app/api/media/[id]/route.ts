import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Serves admin-uploaded images stored in the database (see MediaAsset).
// Public on purpose — these are catalogue/gallery images shown on the storefront.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) {
    return NextResponse.json({ error: "Not found." }, { status: 404 });
  }

  const body = new Uint8Array(asset.data);
  return new NextResponse(body, {
    headers: {
      "Content-Type": asset.mimeType,
      "Content-Length": String(asset.size),
      // Immutable: a given id always maps to the same bytes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
