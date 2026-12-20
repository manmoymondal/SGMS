import { prisma } from "../config/db.js";
import { parseCSV } from "../utils/csvParser.js";


const validateStudentRows = (students) => {
  const errors = [];
  const validStudents = [];
  const seenRollNumbers = new Set();

  students.forEach((student, index) => {
    const lineNumber = index + 2;

    const rollNo = student.roll_no?.trim();
    const name = student.name?.trim();
    const department = student.department?.trim();
    const semester = Number(student.semester);

    const rowErrors = [];

    if (!rollNo) {
      rowErrors.push("Roll number is required");
    }

    if (!name) {
      rowErrors.push("Name is required");
    }

    if (!department) {
      rowErrors.push("Department is required");
    }

    if (
      !student.semester?.trim() ||
      !Number.isInteger(semester) ||
      semester < 1 ||
      semester > 8
    ) {
      rowErrors.push("Semester must be an integer between 1 and 8");
    }

    if (rollNo) {
      if (seenRollNumbers.has(rollNo)) {
        rowErrors.push("Duplicate roll number in CSV");
      } else {
        seenRollNumbers.add(rollNo);
      }
    }

    if (rowErrors.length > 0) {
      errors.push({
        line: lineNumber,
        errors: rowErrors,
      });
    } else {
      validStudents.push({
        rollNo,
        name,
        department,
        currentSemester: semester,
      });
    }
  });

  return { validStudents, errors };
};



export const uploadStudents = async (filePath) => {
  // 1. Parse CSV
  const students = await parseCSV(filePath);

  // 2. Check empty CSV
  if (students.length === 0) {
    const error = new Error("CSV file is empty");
    error.statusCode = 400;
    throw error;
  }

  // 3. Validate headers
  const expectedHeaders = [
    "roll_no",
    "name",
    "department",
    "semester",
  ];

  const actualHeaders = Object.keys(students[0]);

  const hasValidHeaders =
    expectedHeaders.length === actualHeaders.length &&
    expectedHeaders.every((header) =>
      actualHeaders.includes(header)
    );

  if (!hasValidHeaders) {
    const error = new Error(
      "Invalid CSV headers. Expected: roll_no, name, department, semester"
    );
    error.statusCode = 400;
    throw error;
  }

  // 4. Validate individual rows
  const { validStudents, errors } =
    validateStudentRows(students);

  if (errors.length > 0) {
    const error = new Error("CSV validation failed");
    error.statusCode = 400;
    error.details = errors;
    throw error;
  }


  // 5. Check existing roll numbers in database
  const rollNumbers = validStudents.map(
    (student) => student.rollNo
  );

  const existingStudents = await prisma.student.findMany({
    where: {
      rollNo: {
        in: rollNumbers,
      },
    },
    select: {
      rollNo: true,
    },
  });

  if (existingStudents.length > 0) {
    const error = new Error(
      "Some roll numbers already exist in the database"
    );

    error.statusCode = 409;
    error.details = existingStudents.map((student) => ({
      rollNo: student.rollNo,
      message: "Roll number already exists",
    }));

    throw error;
  }


  
  
  // 6. Insert all students inside a transaction
  let result;

  try {
    result = await prisma.$transaction(async (tx) => {
      return await tx.student.createMany({
        data: validStudents,
      });
    });
  } catch (error) {
    // Prisma unique constraint violation

    if (error.code === "P2002") {
      const conflictError = new Error(
        "One or more roll numbers already exist in the database"
      );

      conflictError.statusCode = 409;
      throw conflictError;
    }

    // Forward any other database error
    throw error;
  }

  return result;
};

//

export const getAllStudents = async () => {
  const students = await prisma.student.findMany({
    select: {
      id: true,
      name: true,
      rollNo: true,
      department: true,
      currentSemester: true,
      userId: true,
    },
    orderBy: {
      rollNo: "asc",
    },
  });

  return students;
};

//


export const getStudentProfile = async (userId) => {
  const student = await prisma.student.findUnique({
    where: {
      userId: userId,
    },
    select: {
      id: true,
      name: true,
      rollNo: true,
      department: true,
      currentSemester: true,
      user: {
        select: {
          email: true,
        },
      },
    },
  });

  if (!student) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  return student;
};
