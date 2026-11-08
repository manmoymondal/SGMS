import { prisma } from "./config/db.js";

const main = async () => {
  try {
    const courses = await prisma.course.findMany();

    console.log("Courses:", courses);
  } catch (error) {
    console.error("Database error:", error);
  } finally {
    await prisma.$disconnect();
  }
};

main();