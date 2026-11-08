
import { prisma } from "../config/db.js";

// Get all courses
export const getCourses = async () => {
  const courses = await prisma.course.findMany();

  return courses;
};

// Get course by ID
export const getCourseById = async (id) => {
  const course = await prisma.course.findUnique({
    where: {
      id: id,
    },
  });

  return course;
};

// Create course
export const createCourse = async ({
  courseCode,
  courseName,
  credits,
  semester
}) => {

  const existingCourse = await prisma.course.findUnique({
    where: {
      courseCode
    }
  });

  if (existingCourse) {
    const error = new Error("Course code already exists");
    error.statusCode = 409;
    throw error;
  }

  const course = await prisma.course.create({
    data: {
      courseCode,
      courseName,
      credits,
      semester
    }
  });

  return course;
};
