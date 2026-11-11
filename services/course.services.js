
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

// Upload courses through CSV
export const uploadCourses = async (rows) => {
  // 1. Check whether the CSV contains data
  if (!rows || rows.length === 0) {
    const error = new Error("CSV file is empty");
    error.statusCode = 400;
    throw error;
  }

  // 2. Validate CSV headers
  const expectedHeaders = [
    "course_code",
    "course_name",
    "credits",
    "semester",
  ];

  const actualHeaders = Object.keys(rows[0]);

  const hasCorrectHeaders =
    actualHeaders.length === expectedHeaders.length &&
    expectedHeaders.every((header) => actualHeaders.includes(header));

  if (!hasCorrectHeaders) {
    const error = new Error(
      "Invalid CSV headers. Expected: course_code, course_name, credits, semester"
    );
    error.statusCode = 400;
    throw error;
  }

  // 3. Validate every row
  const errors = [];
  const courses = [];
  const seenCourseCodes = new Set();

  rows.forEach((row, index) => {
    const lineNumber = index + 2;

    const courseCode = row.course_code?.trim();
    const courseName = row.course_name?.trim();
    const creditsValue = row.credits?.trim();
    const semesterValue = row.semester?.trim();

    if (!courseCode || !courseName || !creditsValue || !semesterValue) {
      errors.push(`Line ${lineNumber}: All fields are required`);
      return;
    }

    if (!/^\d+$/.test(creditsValue) || Number(creditsValue) <= 0) {
      errors.push(`Line ${lineNumber}: Credits must be a positive integer`);
      return;
    }

    if (
      !/^[1-8]$/.test(semesterValue)
    ) {
      errors.push(`Line ${lineNumber}: Semester must be between 1 and 8`);
      return;
    }

    const normalizedCode = courseCode.toUpperCase();

    if (seenCourseCodes.has(normalizedCode)) {
      errors.push(
        `Line ${lineNumber}: Duplicate course code ${courseCode} in CSV`
      );
      return;
    }

    seenCourseCodes.add(normalizedCode);

    courses.push({
      courseCode,
      courseName,
      credits: Number(creditsValue),
      semester: Number(semesterValue),
    });
  });

  // 4. Stop if any row is invalid
  if (errors.length > 0) {
    const error = new Error(errors.join("; "));
    error.statusCode = 400;
    throw error;
  }

  // 5. Check whether any course codes already exist in the database
  const existingCourses = await prisma.course.findMany({
    where: {
      courseCode: {
        in: courses.map((course) => course.courseCode),
        mode: "insensitive",
      },
    },
    select: {
      courseCode: true,
    },
  });

  if (existingCourses.length > 0) {
    const duplicateCodes = existingCourses
      .map((course) => course.courseCode)
      .join(", ");

    const error = new Error(
      `These course codes already exist: ${duplicateCodes}`
    );
    error.statusCode = 409;
    throw error;
  }

  // 6. Insert all courses atomically
  try {
    return await prisma.$transaction(async (tx) => {
      return await tx.course.createMany({
        data: courses,
      });
    });
  } catch (error) {
    if (error.code === "P2002") {
      const duplicateError = new Error(
        "One or more course codes already exist"
      );
      duplicateError.statusCode = 409;
      throw duplicateError;
    }

    throw error;
  }
};