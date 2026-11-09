import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../config/db.js";

const createAdmin = async () => {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
  }

  // Check whether this email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    if (existingUser.role !== "ADMIN") {
      throw new Error(
        "This email already belongs to a non-Admin account"
      );
    }

    console.log("Admin account already exists.");
    return;
  }

  // Hash the Admin password
  const passwordHash = await bcrypt.hash(password, 12);

  // Create Admin account
  await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "ADMIN",
    },
  });

  console.log("Initial Admin account created successfully.");
};

createAdmin()
  .catch((error) => {
    console.error("Admin seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });