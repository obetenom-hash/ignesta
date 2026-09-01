// Production start command for Render.
//
// Admin image uploads are written to `public/uploads` at runtime
// (app/api/admin/upload/route.ts). On a host with an ephemeral filesystem that
// folder is lost on every redeploy, so before starting the server we point it at
// the persistent disk via a symlink. The Prisma SQLite database lives on the
// same disk (see DATABASE_URL).

import { mkdirSync, rmSync, symlinkSync } from "node:fs";
import { spawn } from "node:child_process";

const DISK_UPLOADS = process.env.UPLOADS_DIR ?? "/var/data/uploads";
const PUBLIC_UPLOADS = "public/uploads";

mkdirSync(DISK_UPLOADS, { recursive: true });

// Replace public/uploads (a placeholder folder in the repo) with a symlink to
// the persistent disk. Safe to re-run on every boot.
try {
  rmSync(PUBLIC_UPLOADS, { recursive: true, force: true });
  symlinkSync(DISK_UPLOADS, PUBLIC_UPLOADS);
  console.log(`Linked ${PUBLIC_UPLOADS} -> ${DISK_UPLOADS}`);
} catch (err) {
  console.warn(`Could not link uploads directory: ${err.message}`);
}

const child = spawn("npx", ["next", "start"], {
  stdio: "inherit",
  shell: process.platform === "win32",
});
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => child.kill(signal));
}
child.on("exit", (code) => process.exit(code ?? 0));
