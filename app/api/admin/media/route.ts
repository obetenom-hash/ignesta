import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import manifest from "@/lib/media-manifest.json";

// Powers the admin "Choose Existing" image picker. Combines:
//   - images uploaded through the admin (stored in the DB as MediaAsset)
//   - static images committed under public/gallery and public/media
//     (listed from lib/media-manifest.json, built by scripts/generate-media-manifest.mjs)
export async function GET() {
  const uploads = await prisma.mediaAsset.findMany({
    select: { id: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const images: { url: string; source: string }[] = [
    ...uploads.map((a) => ({ url: `/api/media/${a.id}`, source: "uploads" })),
  ];

  for (const [dir, files] of Object.entries(manifest as Record<string, string[]>)) {
    for (const file of files) {
      images.push({ url: `/${dir}/${file}`, source: dir });
    }
  }

  return NextResponse.json({ images });
}
