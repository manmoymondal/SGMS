
import { unlink } from "fs/promises";
import {
  uploadStudents as uploadStudentsService,
  getAllStudents as getAllStudentsService,
  getStudentProfile as getStudentProfileService,
} from "../services/student.services.js";

export const uploadStudents = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: "Please upload a CSV file",
    });
  }

  try {
    const result = await uploadStudentsService(req.file.path);

    return res.status(201).json({
      success: true,
      message: "Students uploaded successfully",
      data: result,
    });

  } catch (error) {
    console.error("Student CSV upload error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Student upload failed",
      ...(error.details && { errors: error.details }),
    });

  } finally {
    await unlink(req.file.path).catch((error) => {
      console.error("Temporary file cleanup failed:", error);
    });
  }
};


// Get all students

export const getAllStudents = async (req, res) => {
  try {
    const students = await getAllStudentsService();

    return res.status(200).json({
      success: true,
      count: students.length,
      data: students,
    });
  } catch (error) {
    console.error("Get all students error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch students",
    });
  }
};


//


export const getMyStudentProfile = async (req, res) => {
  try {
    const student = await getStudentProfileService(req.user.userId);

    return res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    console.error("Get student profile error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch student profile",
    });
  }
};
