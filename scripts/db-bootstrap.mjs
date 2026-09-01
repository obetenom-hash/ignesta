// Seeds the database ONCE — only when it has no admin account yet — so that
// redeploys never wipe real customer bookings, orders or messages.
// Runs during the Vercel build, after `prisma migrate deploy`.

import { execSync } from "node:child_process";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
try {
  const adminCount = await prisma.admin.count();
  if (adminCount === 0) {
    console.log("No admin account found — seeding initial catalogue and admin user...");
    execSync("npx prisma db seed", { stdio: "inherit" });
  } else {
    console.log(`Database already initialised (${adminCount} admin account(s)) — skipping seed.`);
  }
} finally {
  await prisma.$disconnect();
}
