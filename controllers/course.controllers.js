import {
  getCourses as getCoursesService,
  getCourseById as getCourseByIdService,
  createCourse as createCourseService,
  updateCourse as updateCourseService,
  assignTeacher as assignTeacherService,
  uploadCourses as uploadCoursesService,
} from "../services/course.services.js";

import { parseCSV } from "../utils/csvParser.js";
import { unlink } from "fs/promises";

export const getCourses = async (req, res) => {
  try {
    const courses = await getCoursesService();

    return res.status(200).json({
      success: true,
      data: courses,
    });

  } catch (error) {
    console.error("Error fetching courses:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch courses",
    });
  }
};


export const getCourseById = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const course = await getCourseByIdService(id);

    if (!course) {
      return res.status(404).json({
        success: false,
        message: "Course not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: course,
    });

  } catch (error) {
    console.error("Error fetching course:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch course",
    });
  }
};




export const createCourse = async (req, res) => {
  try {
    const { courseCode, courseName, credits, semester } = req.body;

    // Validate required fields
    if (!courseCode || !courseName || credits === undefined || semester === undefined) {
      return res.status(400).json({
        success: false,
        message: "All fields are required"
      });
    }

    // Validate credits and semester
    if (!Number.isInteger(credits) || credits <= 0) {
      return res.status(400).json({
        success: false,
        message: "Credits must be a positive integer"
      });
    }

    if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
      return res.status(400).json({
        success: false,
        message: "Semester must be between 1 and 8"
      });
    }

    const course = await createCourseService({
      courseCode: courseCode.trim(),
      courseName: courseName.trim(),
      credits,
      semester
    });

    return res.status(201).json({
      success: true,
      message: "Course created successfully",
      data: course
    });

  } catch (error) {
    if (error.statusCode === 409) {
      return res.status(409).json({
        success: false,
        message: error.message
      });
    }

    console.error("Error creating course:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create course"
    });
  }
};


export const updateCourse = async (req, res) => {
  try {
    const id = Number(req.params.id);

    // Validate course ID
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    const { courseName, credits, semester } = req.body;

    // Reject an empty request body
    if (Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one field is required",
      });
    }

    // Validate course name if provided
    if (courseName !== undefined) {
      if (typeof courseName !== "string" || !courseName.trim()) {
        return res.status(400).json({
          success: false,
          message: "Course name must be a non-empty string",
        });
      }
    }

    // Validate credits if provided
    if (credits !== undefined) {
      if (!Number.isInteger(credits) || credits <= 0) {
        return res.status(400).json({
          success: false,
          message: "Credits must be a positive integer",
        });
      }
    }

    // Validate semester if provided
    if (semester !== undefined) {
      if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
        return res.status(400).json({
          success: false,
          message: "Semester must be between 1 and 8",
        });
      }
    }

    const updatedCourse = await updateCourseService(id, {
      courseName: courseName?.trim(),
      credits,
      semester,
    });

    return res.status(200).json({
      success: true,
      message: "Course updated successfully",
      data: updatedCourse,
    });

  } catch (error) {
    if (error.statusCode === 404) {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error updating course:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update course",
    });
  }
};

//Assign Teacher
export const assignTeacher = async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const { teacherId } = req.body;

    // Validate course ID
    if (!Number.isInteger(courseId) || courseId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid course ID",
      });
    }

    // Validate teacher ID
    if (!Number.isInteger(teacherId) || teacherId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid teacher ID",
      });
    }

    const assignment = await assignTeacherService(courseId, teacherId);

    return res.status(201).json({
      success: true,
      message: "Teacher assigned to course successfully",
      data: assignment,
    });

  } catch (error) {
    if (error.statusCode === 404 || error.statusCode === 409) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Error assigning teacher:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to assign teacher",
    });
  }
};

// Upload courses through CSV
export const uploadCourses = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a CSV file",
      });
    }

    const rows = await parseCSV(req.file.path);

    const result = await uploadCoursesService(rows);

    return res.status(201).json({
      success: true,
      message: "Courses uploaded successfully",
      data: result,
    });

  } catch (error) {
    if (error.statusCode === 400 || error.statusCode === 409) {
      return res.status(error.statusCode).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Course CSV upload error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to upload courses",
    });

  } finally {
    if (req.file?.path) {
      await unlink(req.file.path).catch(() => {});
    }
  }
};