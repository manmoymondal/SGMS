import { prisma } from "../config/db.js";
import { parseCSV } from "../utils/csvParser.js";


const verifyTeacherCourseAssignment = async ({
  userId,
  courseId,
}) => {
  const parsedCourseId = Number(courseId);

  if (!Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
    const error = new Error("Invalid course ID");
    error.statusCode = 400;
    throw error;
  }

  // Find the teacher profile linked to the logged-in user
  const teacher = await prisma.teacher.findUnique({
    where: {
      userId,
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

  // Check whether this teacher is assigned to the requested course
  const assignment = await prisma.teacherCourse.findUnique({
    where: {
      teacherId_courseId: {
        teacherId: teacher.id,
        courseId: parsedCourseId,
      },
    },
  });

  if (!assignment) {
    const error = new Error(
      "You are not assigned to this course"
    );
    error.statusCode = 403;
    throw error;
  }

  return {
    teacherId: teacher.id,
    courseId: parsedCourseId,
  };
};




const validateMarkRows = (rows) => {
  const errors = [];
  const validMarks = [];
  const seenRollNumbers = new Set();

  rows.forEach((row, index) => {
    const lineNumber = index + 2;
    const rollNo = row.roll_no?.trim();
    const marksValue = row.marks?.trim();
    const marks = Number(marksValue);

    const rowErrors = [];

    // Validate roll number
    if (!rollNo) {
      rowErrors.push("Roll number is required");
    }

    // Validate marks
    if (
      !marksValue ||
      !/^\d+(\.\d{1,2})?$/.test(marksValue) ||
      !Number.isFinite(marks) ||
      marks < 0 ||
      marks > 100
    ) {
      rowErrors.push("Marks must be a number between 0 and 100");
    }

    // Check duplicate roll numbers
    if (rollNo) {
      if (seenRollNumbers.has(rollNo)) {
        rowErrors.push("Duplicate roll number in CSV");
      } else {
        seenRollNumbers.add(rollNo);
      }
    }

    // Collect validation errors or valid records
    if (rowErrors.length > 0) {
      errors.push({
        line: lineNumber,
        errors: rowErrors,
      });
    } else {
      validMarks.push({
        rollNo,
        marks,
      });
    }
  });

  return { validMarks, errors };
};




export const uploadMarks = async ({
  filePath,
  courseId,
  userId,
}) => {
  // 1. Verify teacher-course assignment
  const assignment = await verifyTeacherCourseAssignment({
    userId,
    courseId,
  });

  // 2. Parse CSV
  const rows = await parseCSV(filePath);

  // 3. Reject empty CSV
  if (rows.length === 0) {
    const error = new Error("CSV file is empty");
    error.statusCode = 400;
    throw error;
  }

  
  // 4. Validate CSV headers
  const expectedHeaders = ["roll_no", "marks"];
  const actualHeaders = Object.keys(rows[0]);

  const hasValidHeaders =
    expectedHeaders.length === actualHeaders.length &&
    expectedHeaders.every((header) =>
      actualHeaders.includes(header)
    );

  if (!hasValidHeaders) {
    const error = new Error(
      "Invalid CSV headers. Expected: roll_no, marks"
    );
    error.statusCode = 400;
    throw error;
  }

  // 5. Validate individual rows
const { validMarks, errors } = validateMarkRows(rows);

if (errors.length > 0) {
  const error = new Error("CSV validation failed");
  error.statusCode = 400;
  error.details = errors;
  throw error;
}


  // 6. Check whether all roll numbers exist
  const rollNumbers = validMarks.map(
    (mark) => mark.rollNo
  );

  const existingStudents = await prisma.student.findMany({
    where: {
      rollNo: {
        in: rollNumbers,
      },
    },
    select: {
      id: true,
      rollNo: true,
    },
  });

  const existingRollNumbers = new Set(
    existingStudents.map((student) => student.rollNo)
  );

  const unknownRollNumbers = rollNumbers.filter(
    (rollNo) => !existingRollNumbers.has(rollNo)
  );

  if (unknownRollNumbers.length > 0) {
    const error = new Error(
      "Some roll numbers do not exist in the database"
    );

    error.statusCode = 400;
    error.details = unknownRollNumbers.map((rollNo) => ({
      rollNo,
      message: "Student not found",
    }));

    throw error;
  }


  // 7. Map student IDs to marks
  const studentMap = new Map(
    existingStudents.map((student) => [
      student.rollNo,
      student.id,
    ])
  );

  const marksData = validMarks.map((mark) => ({
    studentId: studentMap.get(mark.rollNo),
    courseId: assignment.courseId,
    marks: mark.marks,
  }));


  // 8. Insert or update marks inside a transaction
  await prisma.$transaction(async (tx) => {
    for (const mark of marksData) {
      await tx.mark.upsert({
        where: {
          studentId_courseId: {
            studentId: mark.studentId,
            courseId: mark.courseId,
          },
        },
        create: mark,
        update: {
          marks: mark.marks,
        },
      });
    }
  });

  return {
    uploadedCount: marksData.length,
  };

};
export const getCourseMarks = async ({ userId, courseId }) => {
  // 1. Verify that the teacher is assigned to this course
  const assignment = await verifyTeacherCourseAssignment({
    userId,
    courseId,
  });

  // 2. Fetch all marks for this course
  const marks = await prisma.mark.findMany({
    where: {
      courseId: assignment.courseId,
    },
    select: {
      marks: true,
      student: {
        select: {
          rollNo: true,
          name: true,
        },
      },
    },
    orderBy: {
      student: {
        rollNo: "asc",
      },
    },
  });

  // 3. Return the marks
  return marks.map((record) => ({
    rollNo: record.student.rollNo,
    name: record.student.name,
    marks: Number(record.marks),
  }));
};



export const getMyMarks = async ({ userId }) => {
  // 1. Find the student profile linked to the logged-in user
  const student = await prisma.student.findUnique({
    where: {
      userId,
    },
    select: {
      id: true,
      marks: {
        select: {
          marks: true,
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

  if (!student) {
    const error = new Error("Student profile not found");
    error.statusCode = 404;
    throw error;
  }

  // 2. Flatten course details into each mark record
  return student.marks
    .map((record) => ({
      courseId: record.course.id,
      courseCode: record.course.courseCode,
      courseName: record.course.courseName,
      credits: record.course.credits,
      semester: record.course.semester,
      marks: Number(record.marks),
    }))
    .sort(
      (a, b) =>
        a.semester - b.semester ||
        a.courseCode.localeCompare(b.courseCode)
    );
};


export const getStudentCourseMarks = async ({
  userId,
  courseId,
  rollNo,
}) => {
  // 1. Verify teacher-course assignment
  const assignment = await verifyTeacherCourseAssignment({
    userId,
    courseId,
  });

  // 2. Find the student's marks for this course
  const record = await prisma.mark.findUnique({
    where: {
      studentId_courseId: {
        studentId: (
          await prisma.student.findUnique({
            where: { rollNo },
            select: { id: true },
          })
        )?.id ?? -1,
        courseId: assignment.courseId,
      },
    },
    select: {
      marks: true,
      student: {
        select: {
          rollNo: true,
          name: true,
        },
      },
    },
  });

  // 3. Handle missing record
  if (!record) {
    const error = new Error(
      "Student marks not found for this course"
    );
    error.statusCode = 404;
    throw error;
  }

  // 4. Return student marks
  return {
    rollNo: record.student.rollNo,
    name: record.student.name,
    marks: Number(record.marks),
  };
};

