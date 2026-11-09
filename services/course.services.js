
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

//Update course
export const updateCourse = async (id, data) => {
  // Check whether the course exists
  const existingCourse = await prisma.course.findUnique({
    where: { id },
  });

  if (!existingCourse) {
    const error = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  // Update only the fields provided by the client
  const updatedCourse = await prisma.course.update({
    where: { id },
    data,
  });

  return updatedCourse;
};


export const assignTeacher = async (courseId, teacherId) => {
  // Check whether the course exists
  const course = await prisma.course.findUnique({
    where: { id: courseId },
  });

  if (!course) {
    const error = new Error("Course not found");
    error.statusCode = 404;
    throw error;
  }

  // Check whether the teacher exists
  const teacher = await prisma.teacher.findUnique({
    where: { id: teacherId },
  });

  if (!teacher) {
    const error = new Error("Teacher not found");
    error.statusCode = 404;
    throw error;
  }

  // Check whether the assignment already exists
  const existingAssignment = await prisma.teacherCourse.findUnique({
    where: {
      teacherId_courseId: {
        teacherId,
        courseId,
      },
    },
  });

  if (existingAssignment) {
    const error = new Error("Teacher is already assigned to this course");
    error.statusCode = 409;
    throw error;
  }

  // Create the assignment
  const assignment = await prisma.teacherCourse.create({
    data: {
      teacherId,
      courseId,
    },
  });

  return assignment;
};
