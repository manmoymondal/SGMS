import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";

/---Create Teacher---/

export const createTeacher = async ({ name, email, password }) => {
  // Check whether email already exists
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error("Email already exists");
    error.statusCode = 409;
    throw error;
  }

  // Hash the password
  const passwordHash = await bcrypt.hash(password, 10);

  // Create User and Teacher records together
  const teacher = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        passwordHash,
        role: "TEACHER",
      },
    });

    const teacher = await tx.teacher.create({
      data: {
        name,
        userId: user.id,
      },
      select: {
        id: true,
        name: true,
        userId: true,
        user: {
          select: {
            email: true,
            role: true,
          },
        },
      },
    });

    return teacher;
  });

  return teacher;
};


/----View All Teachers----/

export const getAllTeachers = async () => {
  const teachers = await prisma.teacher.findMany({
    select: {
      id: true,
      name: true,
      user: {
        select: {
          email: true,
        },
      },
    },
  });

  return teachers.map((teacher) => ({
    id: teacher.id,
    name: teacher.name,
    email: teacher.user.email,
  }));
};

/---View Teacher By ID---/

export const getTeacherById = async (id) => {
  const teacher = await prisma.teacher.findUnique({
    where: {
      id: Number(id),
    },
    select: {
      id: true,
      name: true,
      user: {
        select: {
          email: true,
        },
      },
    },
  });

  if (!teacher) {
    const error = new Error("Teacher not found");
    error.statusCode = 404;
    throw error;
  }

  return {
    id: teacher.id,
    name: teacher.name,
    email: teacher.user.email,
  };
};

/---See Assigned Courses Of Teacher----/

export const getAssignedCourses = async (teacherId) => {
  // 1. Check whether the teacher exists
  const teacher = await prisma.teacher.findUnique({
    where: {
      id: Number(teacherId),
    },
  });

  if (!teacher) {
    const error = new Error("Teacher not found");
    error.statusCode = 404;
    throw error;
  }

  // 2. Retrieve the teacher's assigned courses
  const assignments = await prisma.teacherCourse.findMany({
    where: {
      teacherId: teacher.id,
    },
    select: {
      course: {
        select: {
          id: true,
          courseCode: true,
          courseName: true,
          credits: true,
          semester: true,
        },
      },
    },
  });

  // 3. Return only course information
  return assignments.map((assignment) => assignment.course);
};



export const getTeacherByUserId = async (userId) => {
  const teacher = await prisma.teacher.findUnique({
    where: {
      userId: Number(userId),
    },
    select: {
      id: true,
    },
  });

  if (!teacher) {
    const error = new Error("Teacher profile not found");
    error.statusCode = 404;
    throw error;
  }

  return teacher;
};



/---Get All Teacher When Admin---/


export const getAllTeachersWithCourses = async () => {
  const teachers = await prisma.teacher.findMany({
    select: {
      id: true,
      name: true,
      user: {
        select: {
          email: true,
        },
      },
      courses: {
        select: {
          course: {
            select: {
              id: true,
              courseCode: true,
              courseName: true,
              credits: true,
              semester: true,
            },
          },
        },
      },
    },
  });

  return teachers.map((teacher) => ({
    teacherId: teacher.id,
    name: teacher.name,
    email: teacher.user.email,
    courses: teacher.courses.map(
      (assignment) => assignment.course
    ),
  }));
};