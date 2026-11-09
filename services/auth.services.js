import { prisma } from "../config/db.js";
import bcrypt from "bcryptjs";
import { generateToken } from "../utils/generateToken.js";

export const loginUser = async ({ email, password }) => {
  // 1. Find user by email
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  // 2. Check whether user exists
  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 3. Compare password with stored hash
  const isPasswordValid = await bcrypt.compare(
    password,
    user.passwordHash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  // 4. Generate JWT
  const token = generateToken(user.id, user.role);

  // 5. Return user information and token
  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role,
    },
    token,
  };
};


/---Resgister Student---/


export const registerStudent = async ({ name, email, password, rollNo }) => {
  // 1. Check whether the email is already registered
  const existingUser = await prisma.user.findUnique({
    where: { email },
  });

  if (existingUser) {
    const error = new Error("Email is already registered");
    error.statusCode = 409;
    throw error;
  }

  // 2. Find the student using the roll number
  const student = await prisma.student.findUnique({
    where: { rollNo },
  });

  if (!student) {
    const error = new Error("Student record not found");
    error.statusCode = 404;
    throw error;
  }

  // 3. Verify the submitted name
  if (student.name.trim().toLowerCase() !== name.trim().toLowerCase()) {
    const error = new Error("Name does not match student record");
    error.statusCode = 400;
    throw error;
  }

  // 4. Check whether an account is already linked
  if (student.userId !== null) {
    const error = new Error("Student account already exists");
    error.statusCode = 409;
    throw error;
  }

  // 5. Hash the password
  const passwordHash = await bcrypt.hash(password, 12);

  // 6. Create User and link it to the existing Student
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: "STUDENT",
      student: {
        connect: { id: student.id },
      },
    },
    select: {
      id: true,
      email: true,
      role: true,
    },
  });

  return user;
};
