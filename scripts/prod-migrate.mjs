// Pre-deploy step for Render (runs after the build, before traffic is switched,
// with the persistent disk mounted and all env vars available).
//
//   1. Applies any pending Prisma migrations to the production database.
//   2. Seeds the database ONCE — only when it has no admin account yet — so
//      redeploys never wipe real customer bookings, orders or messages.
//   3. Makes sure the uploads folder on the persistent disk exists.
//
// Run locally against a throwaway DB with:  node scripts/prod-migrate.mjs

import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

const UPLOADS_DIR = process.env.UPLOADS_DIR ?? "/var/data/uploads";

function run(cmd) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma migrate deploy");

const prisma = new PrismaClient();
try {
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    console.log("\nNo admin account found — seeding initial catalogue and admin user...");
    run("npx prisma db seed");
  } else {
    console.log(`\nDatabase already initialised (${adminCount} admin account(s)) — skipping seed.`);
  }
} finally {
  await prisma.$disconnect();
}

try {
  mkdirSync(UPLOADS_DIR, { recursive: true });
  console.log(`\nUploads directory ready: ${UPLOADS_DIR}`);
} catch (err) {
  console.warn(`\nCould not create ${UPLOADS_DIR}: ${err.message}`);
}
