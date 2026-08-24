import { NextResponse } from "next/server";
import { readdir, stat, mkdir } from "fs/promises";
import path from "path";

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const SOURCE_DIRS = ["uploads", "gallery", "media"];

export async function GET() {
  const publicDir = path.join(process.cwd(), "public");
  const images: { url: string; source: string; mtime: number }[] = [];

  for (const dir of SOURCE_DIRS) {
    const fullDir = path.join(publicDir, dir);
    if (dir === "uploads") {
      await mkdir(fullDir, { recursive: true });
    }
    let entries: string[];
    try {
      entries = await readdir(fullDir);
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!IMAGE_EXTENSIONS.has(path.extname(entry).toLowerCase())) continue;
      const stats = await stat(path.join(fullDir, entry));
      images.push({
        url: `/${dir}/${entry}`,
        source: dir,
        mtime: stats.mtimeMs,
      });
    }
  }

  images.sort((a, b) => b.mtime - a.mtime);

  return NextResponse.json({ images });
}
