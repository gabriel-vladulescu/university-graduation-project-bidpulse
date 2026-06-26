import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const count = await prisma.user.count();
  if (count > 0) {
    console.log("seed: users already exist, skipping.");
    return;
  }

  const hash = await bcrypt.hash("demo1234", 10);

  await prisma.user.createMany({
    data: [
      {
        id: "00000000-0000-0000-0000-000000000001",
        email: "alice@demo.com",
        passwordHash: hash,
        fullName: "Alice Smith",
        role: "USER",
      },
      {
        id: "00000000-0000-0000-0000-000000000002",
        email: "bob@demo.com",
        passwordHash: hash,
        fullName: "Bob Jones",
        role: "USER",
      },
    ],
  });

  console.log("seed: created demo users — alice@demo.com and bob@demo.com (password: demo1234)");
}

main().catch(console.error).finally(() => prisma.$disconnect());
