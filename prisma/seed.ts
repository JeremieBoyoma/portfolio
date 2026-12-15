import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 12 characters.");
  }

  await prisma.user.upsert({
    where: { email },
    update: { name: "Administrateur", passwordHash: await bcrypt.hash(password, 12), role: "ADMIN" },
    create: {
      email,
      name: "Administrateur",
      passwordHash: await bcrypt.hash(password, 12),
      role: "ADMIN",
    },
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
